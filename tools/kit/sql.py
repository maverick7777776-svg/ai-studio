#!/usr/bin/env python3
"""用 duckdb 以 SQL 查 CSV／Parquet／JSON，表名固定叫 data。"""
import json, sys
import duckdb

src, q = sys.argv[1], sys.argv[2]
con = duckdb.connect()
con.execute(f"CREATE VIEW data AS SELECT * FROM '{src.replace(chr(39), chr(39)*2)}'")
try:
    cur = con.execute(q)
except Exception as e:
    print(json.dumps({'ok': False, 'summary': 'SQL 錯誤', 'body': str(e)}, ensure_ascii=False)); sys.exit(1)
cols = [d[0] for d in cur.description]
rows = cur.fetchmany(200)
md = '| ' + ' | '.join(cols) + ' |\n|' + '---|' * len(cols) + '\n' + '\n'.join('| ' + ' | '.join(str(v) for v in r) + ' |' for r in rows)
print(json.dumps({'ok': True, 'summary': f'{len(rows)} 列' + ('（只顯示前 200）' if len(rows) == 200 else ''), 'body': f'```sql\n{q}\n```\n\n{md}'}, ensure_ascii=False))
