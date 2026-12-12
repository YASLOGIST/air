import json, tempfile, unittest
from pathlib import Path
from osv_summary import summarize
class SummaryTests(unittest.TestCase):
    def run_report(self,obj,rc):
        with tempfile.TemporaryDirectory() as tmp:
            p=Path(tmp)/"r.json"; p.write_text(json.dumps(obj))
            return summarize(p,rc)
    def test_clean(self): self.assertEqual(self.run_report({"results":[]},0)[0],0)
    def test_finding(self):
        code,msg=self.run_report({"results":[{"packages":[{"package":{"name":"private-example"},"vulnerabilities":[{"id":"GHSA-abcd-1234-5678","details":"private-example"}]}]}]},1)
        self.assertEqual(code,1);self.assertIn("GHSA-abcd-1234-5678",msg);self.assertNotIn("private-example",msg)
    def test_invalid(self): self.assertEqual(self.run_report({},0)[0],2)
    def test_disagreement(self): self.assertEqual(self.run_report({"results":[]},1)[0],2)
    def test_no_packages(self): self.assertEqual(self.run_report({"results":[]},128)[0],2)
    def test_injection(self):
        code,msg=self.run_report({"results":[{"packages":[{"vulnerabilities":[{"id":"::error::untrusted"}]}]}]},1)
        self.assertEqual(code,1);self.assertNotIn("::error::",msg)
if __name__=="__main__": unittest.main()
