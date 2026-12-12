import json
import unittest
from unittest.mock import patch

import app


class ExplorerTests(unittest.TestCase):
    def test_fixed_routes(self):
        for path in ('//evil.test', '/v1/listings?url=x', '/v1/listings/../history', '/app.py'):
            with self.assertRaises(ValueError):
                app.fetch(path)

    def test_protocol(self):
        self.assertEqual(app.rpc(dict(method='initialize', params={'protocolVersion': '2025-03-26'}))
                         ['protocolVersion'], '2025-03-26')
        tools = app.rpc(dict(method='tools/list'))['tools']
        self.assertEqual([t['name'] for t in tools], ['listings'])
        self.assertTrue(tools[0]['annotations']['readOnlyHint'])

    @patch('app.fetch')
    def test_minimize_and_limit(self, fetch):
        fetch.return_value = [dict(price=p, address='private') for p in [None, 100000000, 100000001]]
        req = dict(method='tools/call', params=dict(name='listings'))
        data = json.loads(app.rpc(req)['content'][0]['text'])
        self.assertEqual(data['total'], 1)
        self.assertNotIn('address', data['items'][0])
        for invalid in (True, -1, '100'):
            req['params']['arguments'] = dict(max_price=invalid)
            with self.assertRaises(ValueError):
                app.rpc(req)
