from fastapi.testclient import TestClient
from unittest.mock import patch
import RAG_app as app

def test_chat():
    app.db = app.chromadb.EphemeralClient()
    client = TestClient(app.app)
    response = client.post('/api/library', files={'files': ('note.txt', b'The project is called Folio.')})
    library = response.json()['id']
    with patch.dict(app.os.environ, {}, clear=True), patch.object(app, 'dotenv_values', return_value={}) as config, patch('requests.post') as send:
        result = client.post('/api/chat',json=dict(provider='Cohere', model='test', question='Hello'))
        assert result.status_code == 503 and not send.called
        config.return_value = {name: 'dummy-'+name for name in app.KEY_NAMES.values()}
        send.return_value.status_code = 200
        send.return_value.json.return_value = {'choices':[{'message':{'content':'Folio'}}]}
        for provider in app.providers:
            result = client.post('/api/chat',json=dict(provider=provider, model='test', library=library, question='Name?'))
            assert result.json()['sources'][0]['name']=='note.txt', result.text
            assert send.call_args.kwargs['headers']['Authorization']=='Bearer dummy-'+app.KEY_NAMES[provider]
            assert 'Folio' in send.call_args.kwargs['json']['messages'][0]['content']
    print('Passed')

if __name__ == '__main__':
    test_chat()
