import copy
import datetime as dt
import unittest

from spc_monitor import inspect, references

TODAY=dt.date(2026,12,13)
URL='https://produktinformasjon.legemiddelsok.no/preparatomtaler/00-0001.pdf'
ROW=dict(date=TODAY.isoformat(),version='1'*16,sha256='2'*64,sections=1,terms=[[0,0,4]])
PINS={URL:(ROW['sha256'],{0:1})}


class MonitorTests(unittest.TestCase):
    def scan(self,**changes):
        return inspect({URL:ROW},{URL:dict(ROW,**changes)},PINS,TODAY)

    def test_pins(self):
        self.assertTrue(references())
        self.assertEqual(self.scan()['pin_match'],1)
        self.assertEqual(self.scan(sha256='3'*64)['pin_changed'],1)

    def test_bad_archive(self):
        for change in [dict(date='2026-12-12'),dict(date='2026-12-14'),dict(version='bad'),
                       dict(terms=[[0,0,7]]),dict(sections=2),dict(raw='invalid')]:
            with self.subTest(change=change),self.assertRaises(ValueError):
                self.scan(**change)
        for terms in [[[0,2,1]],[[0,0,0]],[[0,0,1],[0,0,1]],[[False,0,4]],[[0,0,3,2]],[[0,0]],[[999,0,1]]]:
            with self.subTest(terms=terms),self.assertRaises(ValueError):
                self.scan(terms=terms,sha256='4'*64)

    def test_removal_expiry_and_coverage_loss(self):
        other=URL.replace('0001','0002')
        rows={URL:ROW,other:ROW}
        counts=inspect(rows,{other:ROW},PINS,TODAY)
        self.assertEqual((counts['removed'],counts['pin_missing']),(1,1))
        stale=copy.deepcopy(rows)
        stale[URL]=dict(ROW,date=(TODAY-dt.timedelta(days=35)).isoformat())
        self.assertEqual(inspect({},stale,PINS,TODAY)['pin_missing'],1)
        with self.assertRaises(ValueError):
            inspect(rows,{URL:{},other:ROW},PINS,TODAY)


if __name__=='__main__':
    unittest.main()
