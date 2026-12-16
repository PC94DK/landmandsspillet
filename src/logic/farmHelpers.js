import { PROPERTIES, FORESTS } from '../boardData';


export const PLAYER_CONFIG = [
  { id: '0', defaultName: 'Spiller 1', colorName: 'Rød', color: '#e84118' },
  { id: '1', defaultName: 'Spiller 2', colorName: 'Blå', color: '#0097e6' },
  { id: '2', defaultName: 'Spiller 3', colorName: 'Gul', color: '#fbc531' },
  { id: '3', defaultName: 'Spiller 4', colorName: 'Grøn', color: '#44bd32' },
];

// Alle 6 forsikringsbeviser i banken (antal på lager, dækning og pris)
export const INSURANCE_TIERS = [
  { id: 'ins_3200', stock: 1, coverage: 3200000, price: 160000 },
  { id: 'ins_1600', stock: 5, coverage: 1600000, price: 80000 },
  { id: 'ins_800',  stock: 5, coverage: 800000,  price: 40000 },
  { id: 'ins_400',  stock: 6, coverage: 400000,  price: 20000 },
  { id: 'ins_200',  stock: 6, coverage: 200000,  price: 10000 },
  { id: 'ins_100',  stock: 6, coverage: 100000,  price: 5000 },
];


export const QUARTER_NAMES = {
  q1: '1. KVARTAL',
  q2: '2. KVARTAL',
  q3: '3. KVARTAL',
  q4: '4. KVARTAL',
};

export function getQuarterForDay(day) {
  if (day >= 1 && day <= 27) return 'q1';
  if (day >= 28 && day <= 54) return 'q2';
  if (day >= 55 && day <= 81) return 'q3';
  if (day >= 82 && day <= 108) return 'q4';
  return null;
}

export function getCropCostForProperty(category) {
  if (category === 'husmandssted') return 10000;
  if (category === 'bondegaard') return 30000;
  if (category === 'herregaard') return 100000;
  return 10000;
}

// Pris for at købe 1 dyrebesætning afhængigt af boligtypen
export function getLivestockCostForProperty(category) {
  if (category === 'husmandssted') return 100000;
  if (category === 'bondegaard') return 300000;
  if (category === 'herregaard') return 1000000;
  return 100000;
}

// Find den aktuelle pris for 1 dyrebesætning til en given spiller
export function getPlayerLivestockPrice(G, playerId) {
  const player = G.players[playerId];
  const homeProp = PROPERTIES.find((p) => p.id === player?.homesteadId);
  return getLivestockCostForProperty(homeProp?.category || 'husmandssted');
}

// Beregn en spillers samlede forsikringsdækning ud fra deres aktive beviser
export function getPlayerTotalInsurance(player) {
  if (!player?.insurancePolicies || player.insurancePolicies.length === 0) {
    return player?.insurance ?? 0;
  }
  return player.insurancePolicies.reduce((sum, pol) => sum + pol.coverage, 0);
}


export function getHarvestValueForProperty(category) {
  if (category === 'husmandssted') return 100000;
  if (category === 'bondegaard') return 300000;
  if (category === 'herregaard') return 1000000;
  return 100000;
}

export function countPlayerCrops(G, playerId) {
  const ownedProps = PROPERTIES.filter((p) => G.ownedProperties[p.id] === playerId);
  let total = 0;

  for (const prop of ownedProps) {
    for (let idx = 0; idx < prop.fields.length; idx++) {
      const existing = G.fieldCrops[`${prop.id}-${idx}`];
      if (existing) {
        total += typeof existing === 'string' ? 1 : existing.count || 1;
      }
    }
  }
  return total;
}

export function calculatePlayerHarvestDetails(G, playerId) {
  const ownedProps = PROPERTIES.filter((p) => G.ownedProperties[p.id] === playerId);
  let totalPayout = 0;
  const parts = [];

  for (const prop of ownedProps) {
    const valuePerCrop = getHarvestValueForProperty(prop.category);
    let propCrops = 0;

    for (let idx = 0; idx < prop.fields.length; idx++) {
      const existing = G.fieldCrops[`${prop.id}-${idx}`];
      if (existing) {
        propCrops += typeof existing === 'string' ? 1 : existing.count || 1;
      }
    }

    if (propCrops > 0) {
      totalPayout += propCrops * valuePerCrop;
      parts.push(`${propCrops}x${valuePerCrop.toLocaleString()}`);
    }
  }

  return {
    total: totalPayout,
    breakdown: parts.join(' + '),
  };
}

export function clearPlayerCrops(G, playerId) {
  const ownedProps = PROPERTIES.filter((p) => G.ownedProperties[p.id] === playerId);
  for (const prop of ownedProps) {
    for (let idx = 0; idx < prop.fields.length; idx++) {
      delete G.fieldCrops[`${prop.id}-${idx}`];
    }
  }
}

export function ruinCropFieldsForYear(G, cropId, targetPlayerId = null) {
  let affectedCount = 0;

  Object.entries(G.ownedProperties).forEach(([propId, ownerId]) => {
    if (targetPlayerId !== null && ownerId !== targetPlayerId) return;
    const prop = PROPERTIES.find((p) => p.id === propId);
    if (!prop) return;

    prop.fields.forEach((_, idx) => {
      const fieldKey = `${propId}-${idx}`;
      const existing = G.fieldCrops[fieldKey];
      const existingCropId = typeof existing === 'string' ? existing : existing?.cropId;

      if (existingCropId === cropId) {
        delete G.fieldCrops[fieldKey];
        G.ruinedFields[fieldKey] = cropId;
        affectedCount += 1;
      }
    });
  });

  return affectedCount;
}

export function removeCropTokens(G, cropId, amountToRemove = 1, targetPlayerId = null) {
  let removedTotal = 0;

  Object.entries(G.ownedProperties).forEach(([propId, ownerId]) => {
    if (targetPlayerId !== null && ownerId !== targetPlayerId) return;
    const prop = PROPERTIES.find((p) => p.id === propId);
    if (!prop) return;

    prop.fields.forEach((_, idx) => {
      const fieldKey = `${propId}-${idx}`;
      const existing = G.fieldCrops[fieldKey];
      if (!existing) return;

      const existingCropId = typeof existing === 'string' ? existing : existing.cropId;
      if (existingCropId === cropId) {
        const currentCount = typeof existing === 'string' ? 1 : existing.count || 1;
        const removed = Math.min(currentCount, amountToRemove);
        const left = currentCount - removed;

        if (left <= 0) {
          delete G.fieldCrops[fieldKey];
        } else {
          G.fieldCrops[fieldKey] = { cropId, count: left };
        }
        removedTotal += removed;
      }
    });
  });

  return removedTotal;
}

export function findTargetFieldForSow(G, playerId, cropId) {
  const player = G.players[playerId];
  if (!player || player.hasHarvestedThisYear) return null;

  const ownedProps = PROPERTIES.filter((p) => G.ownedProperties[p.id] === playerId);
  const remainingRolls = G.sowPointsAvailable || 1;

  for (const prop of ownedProps) {
    const cost = getCropCostForProperty(prop.category);
    if (player.money < cost * remainingRolls) continue;

    for (let idx = 0; idx < prop.fields.length; idx++) {
      const fieldKey = `${prop.id}-${idx}`;
      if (G.ruinedFields?.[fieldKey]) continue;

      const existing = G.fieldCrops[fieldKey];
      const existingCropId = typeof existing === 'string' ? existing : existing?.cropId;
      if (existingCropId === cropId) {
        return { fieldKey, prop, idx, cost, isStacking: true };
      }
    }
  }

  for (const prop of ownedProps) {
    const cost = getCropCostForProperty(prop.category);
    if (player.money < cost * remainingRolls) continue;

    const propAlreadyHasCrop = prop.fields.some((_, idx) => {
      const existing = G.fieldCrops[`${prop.id}-${idx}`];
      const existingCropId = typeof existing === 'string' ? existing : existing?.cropId;
      return existingCropId === cropId;
    });
    if (propAlreadyHasCrop) continue;

    for (let idx = 0; idx < prop.fields.length; idx++) {
      const fieldKey = `${prop.id}-${idx}`;
      if (G.ruinedFields?.[fieldKey]) continue;
      if (!G.fieldCrops[fieldKey]) {
        return { fieldKey, prop, idx, cost, isStacking: false };
      }
    }
  }

  return null;
}

// Takseringsværdier for landbrug
export function getPropertyValuation(category) {
  if (category === 'husmandssted') return 500000;
  if (category === 'bondegaard') return 2000000;
  if (category === 'herregaard') return 7500000;
  if (category === 'slot') return 25000000;
  return 0;
}

// Fast årlig omkostning pr. dyrebesætning ved årsskifte (hvis man IKKE opgraderer)
export function getLivestockUpkeepCost(category) {
  if (category === 'husmandssted') return 20000;
  if (category === 'bondegaard') return 60000;
  if (category === 'herregaard') return 200000;
  return 20000;
}

// Næste opgraderingstrin for en gård
export function getNextPropertyCategory(category) {
  if (category === 'husmandssted') return 'bondegaard';
  if (category === 'bondegaard') return 'herregaard';
  if (category === 'herregaard') return 'slot';
  return null;
}

// Beregn en spillers samlede formue til slutstillingen (kontanter + gård + skove + besætning)
export function calculatePlayerNetWorth(G, playerId) {
  const player = G.players[playerId];
  if (!player) return { cash: 0, farm: 0, forests: 0, livestock: 0, total: 0 };

  const cash = player.money || 0;
  const homeProp = PROPERTIES.find((p) => p.id === player.homesteadId);
  const farm = homeProp ? getPropertyValuation(homeProp.category) : 0;

  let forests = 0;
  Object.entries(G.ownedForests || {}).forEach(([forestId, ownerId]) => {
    if (ownerId === playerId) {
      const f = FORESTS.find((item) => item.id === forestId);
      if (f) forests += f.value;
    }
  });

  const livestockUnitVal = homeProp ? getLivestockCostForProperty(homeProp.category) : 100000;
  const livestock = (player.livestockCount || 0) * livestockUnitVal;

  return {
    cash,
    farm,
    forests,
    livestock,
    total: cash + farm + forests + livestock,
  };
}
