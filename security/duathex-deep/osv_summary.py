"""Emit public advisory IDs only; never emit raw scanner output."""
import json
import re
import sys
from pathlib import Path

def summarize(report, rc):
    if rc not in (0,1):
        return 2, f"UNKNOWN: scanner exit {rc}; no verified result"
    try:
        data=json.loads(Path(report).read_text())
        results=data["results"]
        if not isinstance(results,list): raise ValueError()
        findings=0
        affected=0
        ids=set()
        for result in results:
            packages=result.get("packages") or []
            if not isinstance(packages,list): raise ValueError()
            for pkg in packages:
                vulns=pkg.get("vulnerabilities") or []
                if not isinstance(vulns,list): raise ValueError()
                if vulns: affected+=1
                for v in vulns:
                    findings+=1
                    ident=v.get("id","")
                    if isinstance(ident,str) and re.fullmatch(r"(?:CVE-[0-9]{4}-[0-9]{4,}|GHSA-[a-z0-9]{4}-[a-z0-9]{4}-[a-z0-9]{4})",ident):
                        ids.add(ident)
        if rc==0 and findings==0:
            return 0,"PASS: scanner reports no findings for root lockfile"
        if rc==1 and findings>0:
            return 1,f"REVIEW: {affected} affected package records; {findings} advisory records; public IDs: "+(", ".join(sorted(ids)[:100]) or "none of the supported ID formats")
        return 2,"UNKNOWN: exit code and structured results disagree"
    except (OSError,ValueError,TypeError,AttributeError,KeyError):
        return 2,"UNKNOWN: missing or invalid structured scanner report"
if __name__=="__main__":
    code,message=summarize(sys.argv[1],int(sys.argv[2]))
    print(message)
    sys.exit(code)
