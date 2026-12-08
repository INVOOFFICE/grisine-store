from pathlib import Path
import re,sys,json,html
from urllib.parse import urlsplit
root=Path(__file__).resolve().parent
if len(sys.argv)!=3: raise SystemExit("Usage: python configure.py https://your-domain.ma PIXEL_ID (or - to disable)")
url=sys.argv[1].rstrip("/"); u=urlsplit(url); pixel=sys.argv[2]
if u.scheme!="https" or not u.netloc or u.path or u.query or u.fragment or u.username: raise SystemExit("Use HTTPS domain only")
if pixel!="-" and not re.fullmatch(r"[0-9]{5,25}",pixel): raise SystemExit("Invalid pixel ID")
p=root/"index.html"; s=p.read_text(); s=re.sub(r'<(?:link|meta) [^>]*data-grisine-domain[^>]*>',"",s); v=html.escape(url,quote=True); s=s.replace("</head>",f'<link data-grisine-domain="1" rel="canonical" href="{v}/"><meta data-grisine-domain="1" property="og:url" content="{v}/"><meta data-grisine-domain="1" property="og:image" content="{v}/assets/images/product-01.webp"></head>');p.write_text(s)
(root/"assets/js/config.js").write_text("window.GRISINE_CONFIG = "+json.dumps({"metaPixelId":"" if pixel=="-" else pixel,"domain":url})+";\n")
(root/"robots.txt").write_text("User-agent: *\nAllow: /\nSitemap: "+url+"/sitemap.xml\n")
(root/"sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>'+html.escape(url)+'/</loc></url></urlset>')
print("Configuration terminée.")
