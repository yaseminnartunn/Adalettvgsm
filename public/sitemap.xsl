<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0"
  xmlns:xsl="http://www.w3.org/1999/XSL/Transform"
  xmlns:s="http://www.sitemaps.org/schemas/sitemap/0.9">
  <xsl:output method="html" encoding="UTF-8" indent="yes"/>
  <xsl:template match="/">
    <html lang="tr">
      <head>
        <meta charset="UTF-8"/>
        <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
        <title>Site Haritası | AdaletTV GYS</title>
        <style>
          body { font-family: system-ui, -apple-system, sans-serif; background: #f4f5f7; color: #0f172a; margin: 0; padding: 2rem 1rem; }
          .wrap { max-width: 960px; margin: 0 auto; background: #fff; border-radius: 20px; padding: 2rem; box-shadow: 0 12px 32px -18px rgba(15,23,42,.2); }
          h1 { margin: 0 0 .5rem; font-size: 1.6rem; }
          p { color: #64748b; margin: 0 0 1.5rem; }
          table { width: 100%; border-collapse: collapse; font-size: .92rem; }
          th { text-align: left; background: #040b18; color: #fff; padding: .75rem 1rem; }
          th:first-child { border-radius: 10px 0 0 10px; }
          th:last-child { border-radius: 0 10px 10px 0; }
          td { padding: .75rem 1rem; border-bottom: 1px solid #e2e8f0; word-break: break-all; }
          a { color: #2563eb; text-decoration: none; font-weight: 600; }
          a:hover { text-decoration: underline; }
        </style>
      </head>
      <body>
        <div class="wrap">
          <h1>AdaletTV GYS — XML Site Haritası</h1>
          <p>Bu sayfa arama motorları için indekslenebilir açık URL'leri listeler. Toplam URL: <xsl:value-of select="count(s:urlset/s:url)"/></p>
          <table>
            <thead>
              <tr>
                <th>URL</th>
                <th>Öncelik</th>
                <th>Güncelleme Sıklığı</th>
                <th>Son Değişiklik</th>
              </tr>
            </thead>
            <tbody>
              <xsl:for-each select="s:urlset/s:url">
                <tr>
                  <td><a href="{s:loc}"><xsl:value-of select="s:loc"/></a></td>
                  <td><xsl:value-of select="s:priority"/></td>
                  <td><xsl:value-of select="s:changefreq"/></td>
                  <td><xsl:value-of select="s:lastmod"/></td>
                </tr>
              </xsl:for-each>
            </tbody>
          </table>
        </div>
      </body>
    </html>
  </xsl:template>
</xsl:stylesheet>
