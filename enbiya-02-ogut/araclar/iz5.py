"""iz5.py KLASOR : baş izlerini (cek.py, IZ=1) src/v5/iz.json içinde toplar"""
import json, sys, os
H = os.path.dirname(os.path.abspath(__file__)); json.dump({s: json.load(open(f'{sys.argv[1]}/{s}/iz.json')) for s in ('oyun', 'fisilti')}, open(H + '/../src/v5/iz.json', 'w'), separators=(',', ':'))
