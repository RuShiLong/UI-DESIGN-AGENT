export const portfolioIntent = (text) =>
  /\bport[\s-]?folio\b|hồ sơ (?:năng lực|cá nhân)|trang cá nhân/i.test(text);
