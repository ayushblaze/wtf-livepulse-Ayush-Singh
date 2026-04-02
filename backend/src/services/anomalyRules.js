export function computeZeroCheckinsRisk(gym) {
  const isActive = (gym.status || 'active') === 'active';
  const recentCheckins = Number(gym.recent_checkins_2h || 0);
  const isWithinOperatingHours = Boolean(gym.is_within_operating_hours);
  return isActive && isWithinOperatingHours && recentCheckins === 0;
}

export function computeCapacityBreachRisk(gym) {
  const capacity = Number(gym.capacity || 0);
  const occupancy = Number(gym.current_occupancy || 0);
  return capacity > 0 && occupancy / capacity >= 0.9;
}

export function computeRevenueDropRisk(gym) {
  const todayRevenue = Number(gym.today_revenue || 0);
  const sameDayLastWeekRevenue = Number(gym.same_day_last_week_revenue || 0);

  if (sameDayLastWeekRevenue <= 0) {
    return false;
  }

  return todayRevenue <= sameDayLastWeekRevenue * 0.7;
}

export function shouldAutoResolve(anomalyType, gym) {
  if (anomalyType === 'zero_checkins') {
    return Number(gym.recent_checkins_2h || 0) > 0;
  }

  if (anomalyType === 'capacity_breach') {
    const capacity = Number(gym.capacity || 0);
    const occupancy = Number(gym.current_occupancy || 0);
    return capacity > 0 && occupancy / capacity < 0.85;
  }

  if (anomalyType === 'revenue_drop') {
    const todayRevenue = Number(gym.today_revenue || 0);
    const sameDayLastWeekRevenue = Number(gym.same_day_last_week_revenue || 0);
    if (sameDayLastWeekRevenue <= 0) {
      return true;
    }
    return todayRevenue >= sameDayLastWeekRevenue * 0.8;
  }

  return false;
}