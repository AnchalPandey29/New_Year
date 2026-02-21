export const createPageUrl = (pageName) => {
  const routes = {
    Home: '/',
    Dreams: '/dreams',
    MemoryCapsule: '/memories',
    MediaStudio: '/studio',
    Arcade: '/arcade',
    TreasureTrails: '/trails',
    TimeVault: '/vault',
    CreateTogether: '/create',
    SafeSpace: '/safe-space',
    YearReview: '/year-review'
  };
  return routes[pageName] || '/';
};
