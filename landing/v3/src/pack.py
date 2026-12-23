"""geo/*.bin -> geo/*.json (base64): двоичные файлы артефакт не отдаёт гостям по открытой ссылке, а json отдаёт."""
import base64, json, pathlib
for f in pathlib.Path(__file__).parent.parent.joinpath('geo').glob('*.bin'):
    f.with_suffix('.json').write_text(json.dumps({'b': base64.b64encode(f.read_bytes()).decode()})); f.unlink(); print(f.stem)
