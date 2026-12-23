"""Re-inject tools/outbox.js + tools/field_team.js into web/index.html <script id="teamtools">."""
p='web/index.html';s=open(p,encoding='utf-8').read()
i=s.find('<script id="teamtools">');j=s.find('</script>',i);blk=s[i:j]
k=blk.find('/* ===== SV Screens · offline-safe saving');assert k>0,"outbox not found"
ob=open('tools/outbox.js',encoding='utf-8').read();ft=open('tools/field_team.js',encoding='utf-8').read()
s=s[:i]+blk[:k]+ob+ft+s[j:];open(p,'w',encoding='utf-8').write(s);print("field_team injected",len(ft))
