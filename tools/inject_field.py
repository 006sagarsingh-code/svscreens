"""Re-inject tools/field_team.js into web/index.html <script id="teamtools"> (after outbox.js)."""
import subprocess,sys
p='web/index.html';s=open(p).read()
i=s.find('<script id="teamtools">');j=s.find('</script>',i);blk=s[i:j]
ob=open('tools/outbox.js').read();k=blk.find(ob);assert k>0,"outbox not found"
ft=open('tools/field_team.js').read()
s=s[:i]+blk[:k+len(ob)]+ft+s[j:];open(p,'w').write(s);print("field_team injected",len(ft))
