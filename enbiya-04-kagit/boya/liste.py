import json, glob, os
K = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'k'); json.dump({os.path.basename(f)[:-5]: [d[c] for c in 'xywh'] for f in sorted(glob.glob(K + '/*.json')) for d in [json.load(open(f))]}, open(K + '/../../src/k.json', 'w'))
