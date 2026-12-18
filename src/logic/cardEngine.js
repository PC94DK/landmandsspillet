import { PROPERTIES, FORESTS } from '../boardData';
import { getCropCostForProperty, clearPlayerCrops } from './farmHelpers';

export function getNeighborPlayer(G, ctx, direction) {
  const numPlayers = ctx.numPlayers;
  if (numPlayers <= 1) return null;
  const currentIdx = Number(ctx.currentPlayer);
  if (numPlayers === 2) {
    return G.players[String((currentIdx + 1) % 2)];
  }
  const offset = direction === 'left' ? 1 : -1;
  const neighborIdx = (currentIdx + offset + numPlayers) % numPlayers;
  return G.players[String(neighborIdx)];
}

export function previewCardOutcome(G, ctx, card) {
  const player = G.players[ctx.currentPlayer];
  const homeProp = PROPERTIES.find((p) => p.id === player?.homesteadId);
  const cat = homeProp?.category || 'husmandssted';
  const eff = card?.effect || {};

  if (eff.type === 'payPerForest') {
    const forestCount = Object.values(G.ownedForests || {}).filter((id) => id === player.id).length;
    const total = forestCount * eff.amount;
    return { summary: `Du ejer ${forestCount} skov(e) → Betal ${total.toLocaleString()} kr.` };
  }

  if (eff.type === 'gainForestPercent') {
    let forestValueSum = 0;
    Object.entries(G.ownedForests || {}).forEach(([fId, ownerId]) => {
      if (ownerId === player.id) {
        const f = FORESTS.find((item) => item.id === fId);
        if (f) forestValueSum += f.value;
      }
    });
    const gain = Math.round(forestValueSum * eff.percent);
    return {
      summary: `Samlet skovværdi: ${forestValueSum.toLocaleString()} kr. → Du modtager ${gain.toLocaleString()} kr.`,
    };
  }

  if (eff.type === 'payByFarm') {
    const rawCost = eff.rates[cat] || 0;
    const covered = eff.insured ? Math.min(rawCost, player.insurance || 0) : 0;
    const toPay = Math.max(0, rawCost - covered);
    if (eff.insured) {
      return {
        summary: `Skade: ${rawCost.toLocaleString()} kr. • Forsikring dækker: ${covered.toLocaleString()} kr. → Du betaler: ${toPay.toLocaleString()} kr.`,
      };
    }
    return { summary: `Du betaler ${toPay.toLocaleString()} kr.` };
  }

  if (eff.type === 'payNeighbor' || eff.type === 'receiveFromNeighbor') {
    const neighbor = getNeighborPlayer(G, ctx, eff.direction);
    if (!neighbor) return { summary: 'Ingen medspiller at handle med.' };
    return eff.type === 'payNeighbor'
      ? { summary: `Du betaler ${eff.amount.toLocaleString()} kr. til ${neighbor.name}.` }
      : { summary: `${neighbor.name} betaler ${eff.amount.toLocaleString()} kr. til dig.` };
  }

  if (eff.type === 'gainPerLivestockByFarm' || eff.type === 'payPerLivestockByFarm') {
    const count = player.livestockCount || 0;
    const unit = eff.rates[cat] || 0;
    const total = count * unit;
    const verb = eff.type === 'gainPerLivestockByFarm' ? 'modtager' : 'betaler';
    return { summary: `Du har ${count} dyrebesætning(er) → Du ${verb} ${total.toLocaleString()} kr.` };
  }

  if (eff.type === 'keepForYearEndLivestock') {
    const count = player.livestockCount || 0;
    if (count > 0) {
      return { summary: `Du har ${count} dyrebesætning(er) → Kortet gemmes til årets udgang!` };
    }
    return { summary: 'Du har ingen dyrebesætning lige nu, så kortet giver ingen gevinst.' };
  }

  return { summary: '' };
}

export function applyCardEffect(G, ctx, card) {
  const player = G.players[ctx.currentPlayer];
  const homeProp = PROPERTIES.find((p) => p.id === player?.homesteadId);
  const cat = homeProp?.category || 'husmandssted';
  const eff = card?.effect || {};

  if (eff.type === 'payPerForest') {
    const forestCount = Object.values(G.ownedForests || {}).filter((id) => id === player.id).length;
    const total = forestCount * eff.amount;
    player.money -= total;
    G.log.unshift(`🌲 ${player.name}: ${card.title} – betalte ${total.toLocaleString()} kr.`);
    return 'done';
  }

  if (eff.type === 'gainForestPercent') {
    let forestValueSum = 0;
    Object.entries(G.ownedForests || {}).forEach(([fId, ownerId]) => {
      if (ownerId === player.id) {
        const f = FORESTS.find((item) => item.id === fId);
        if (f) forestValueSum += f.value;
      }
    });
    const gain = Math.round(forestValueSum * eff.percent);
    player.money += gain;
    G.log.unshift(`🌲 ${player.name}: ${card.title} – modtog ${gain.toLocaleString()} kr.`);
    return 'done';
  }
  if (eff.type === 'payByFarm') {
    const rawCost = eff.rates[cat] || 0;
    const covered = eff.insured ? Math.min(rawCost, player.insurance || 0) : 0;
    const toPay = Math.max(0, rawCost - covered);
    player.money -= toPay;
    G.log.unshift(
      `🏠 ${player.name}: ${card.title} – betalte ${toPay.toLocaleString()} kr.${covered > 0 ? ` (forsikring dækkede ${covered.toLocaleString()} kr.)` : ''}.`
    );
    return 'done';
  }

  if (eff.type === 'payNeighbor') {
    const neighbor = getNeighborPlayer(G, ctx, eff.direction);
    if (neighbor) {
      player.money -= eff.amount;
      neighbor.money += eff.amount;
      G.log.unshift(`🤝 ${player.name} betalte ${eff.amount.toLocaleString()} kr. til ${neighbor.name}.`);
    }
    return 'done';
  }

  if (eff.type === 'receiveFromNeighbor') {
    const neighbor = getNeighborPlayer(G, ctx, eff.direction);
    if (neighbor) {
      neighbor.money -= eff.amount;
      player.money += eff.amount;
      G.log.unshift(`🤝 ${neighbor.name} tilbagebetalte ${eff.amount.toLocaleString()} kr. til ${player.name}.`);
    }
    return 'done';
  }

  if (eff.type === 'gainFixed') {
    player.money += eff.amount;
    G.log.unshift(`💰 ${player.name}: ${card.title} – modtog ${eff.amount.toLocaleString()} kr.`);
    return 'done';
  }

  if (eff.type === 'payAndExtraRoll') {
    player.money -= eff.amount;
    G.pendingExtraRoll = true;
    G.log.unshift(`🐕 ${player.name}: ${card.title} – betalte ${eff.amount.toLocaleString()} kr. og får et ekstra slag!`);
    return 'done';
  }

  if (eff.type === 'gainPerLivestockByFarm') {
    const total = (player.livestockCount || 0) * (eff.rates[cat] || 0);
    player.money += total;
    G.log.unshift(`🐑 ${player.name}: ${card.title} – modtog ${total.toLocaleString()} kr.`);
    return 'done';
  }

  if (eff.type === 'payPerLivestockByFarm') {
    const total = (player.livestockCount || 0) * (eff.rates[cat] || 0);
    player.money -= total;
    G.log.unshift(`🌾 ${player.name}: ${card.title} – betalte ${total.toLocaleString()} kr.`);
    return 'done';
  }

  if (eff.type === 'keepForYearEndLivestock') {
    if ((player.livestockCount || 0) > 0) {
      if (!player.savedCards) player.savedCards = [];
      player.savedCards.push(card);
      G.log.unshift(`🐎 ${player.name} gemte kortet "${card.title}" til årets udgang!`);
    } else {
      G.log.unshift(`🐎 ${player.name} trak "${card.title}", men har ingen dyrebesætning.`);
    }
    return 'done';
  }

  if (eff.type === 'floodResow') {
    clearPlayerCrops(G, player.id);
    G.cardSubMode = 'floodResow';
    G.cardCropsBought = [];
    G.log.unshift(`🌊 ${player.name}: Oversvømmelse! Alle marker ryddet – køb evt. op til 3 nye afgrøder.`);
    return 'interactive';
  }

  if (eff.type === 'freeSingleCrop') {
    G.cardSubMode = 'freeSingleCrop';
    G.log.unshift(`☀️ ${player.name}: Godt vejr! Vælg 1 gratis valgfri tilsåningsbrik.`);
    return 'interactive';
  }

  return 'done';
}

export function resolveSavedCardsBeforeYearEnd(G) {
  Object.values(G.players).forEach((p) => {
    if (!p.savedCards || p.savedCards.length === 0) return;

    const homeProp = PROPERTIES.find((prop) => prop.id === p.homesteadId);
    const cat = homeProp?.category || 'husmandssted';

    p.savedCards.forEach((card) => {
      if (card.effect?.type === 'keepForYearEndLivestock') {
        const payout = card.effect.rates[cat] || 0;
        p.money += payout;
        G.log.unshift(
          `🐎💰 Årets udgang: ${p.name} indkasserede ${payout.toLocaleString()} kr. for "${card.title}".`
        );
      }
    });

    p.savedCards = [];
  });
}


export function applyFreeSingleCrop(G, playerId, cropId) {
  const ownedProps = PROPERTIES.filter((p) => G.ownedProperties[p.id] === playerId);

  for (const prop of ownedProps) {
    for (let idx = 0; idx < prop.fields.length; idx++) {
      const key = `${prop.id}-${idx}`;
      if (G.ruinedFields?.[key]) continue;
      const existing = G.fieldCrops[key];
      const existingId = typeof existing === 'string' ? existing : existing?.cropId;
      if (existingId === cropId) {
        if (typeof existing === 'string') {
          G.fieldCrops[key] = { cropId, count: 2 };
        } else {
          existing.count += 1;
        }
        return true;
      }
    }
  }

  for (const prop of ownedProps) {
    for (let idx = 0; idx < prop.fields.length; idx++) {
      const key = `${prop.id}-${idx}`;
      if (G.ruinedFields?.[key]) continue;
      if (!G.fieldCrops[key]) {
        G.fieldCrops[key] = { cropId, count: 1 };
        return true;
      }
    }
  }

  return false;
}

export function applyFloodResowCrop(G, playerId, cropId) {
  const player = G.players[playerId];
  if (!G.cardCropsBought) G.cardCropsBought = [];
  if (G.cardCropsBought.length >= 3 || G.cardCropsBought.includes(cropId)) return false;

  const ownedProps = PROPERTIES.filter((p) => G.ownedProperties[p.id] === playerId);

  for (const prop of ownedProps) {
    const cost = getCropCostForProperty(prop.category);
    if (player.money < cost) continue;

    for (let idx = 0; idx < prop.fields.length; idx++) {
      const key = `${prop.id}-${idx}`;
      if (G.ruinedFields?.[key]) continue;
      if (!G.fieldCrops[key]) {
        player.money -= cost;
        G.fieldCrops[key] = { cropId, count: 1 };
        G.cardCropsBought.push(cropId);
        return cost;
      }
    }
  }

  return false;
}
