SELECT
  s.product_id AS productId,
  p.name AS productName,
  s.marketplace_id AS marketplaceId,
  m.name AS marketplaceName,
  SUM(s.quantity) AS quantity,
  SUM(s.revenue) AS revenue,
  SUM(s.cogs) AS cogs,
  SUM(s.commission) AS commission,
  SUM(s.logistics) AS logistics,
  SUM(s.ads) AS ads
FROM sale_metrics s
JOIN products p ON p.id = s.product_id
JOIN marketplaces m ON m.id = s.marketplace_id
WHERE s.date >= COALESCE(@from, '')
  AND s.date <= COALESCE(@to, '9999-12-31')
GROUP BY s.product_id, s.marketplace_id
ORDER BY p.name, s.marketplace_id
