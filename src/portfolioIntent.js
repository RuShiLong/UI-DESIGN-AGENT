export const portfolioIntent = (text) =>
  /\bport[\s-]?folio\b|hồ sơ (?:năng lực|cá nhân)|trang cá nhân|trang giới thiệu (?:bản thân|cá nhân|các dự án)/i.test(
    text,
  );
