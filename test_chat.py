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
    with patch.object(app, 'HOSTED', True), patch.dict(app.os.environ, COHERE_API_KEY='dummy'), patch('requests.post') as send:
        headers = {'origin':'https://testserver'}
        a, b = [TestClient(app.app, base_url='https://testserver', headers=headers) for _ in range(2)]
        assert a.get('/').status_code == 200 and b.get('/api/library').json() == []
        item = a.post('/api/library', files={'files': ('private.txt', b'Private note')}).json()
        assert a.get('/api/library').json() == [item]
        assert b.get('/api/library').json() == []
        body = dict(provider='Cohere', model=app.MODELS['Cohere'], library=item['id'], question='Read')
        assert b.post('/api/chat', json=body).status_code == 404 and not send.called
        send.return_value.status_code = 200
        send.return_value.json.return_value = {'choices':[{'message':{'content':'OK'}}]}
        assert a.post('/api/chat', json=body).status_code == 200
        for _ in range(20):
            response = b.post('/api/chat', json={})
        assert response.status_code == 429
    print('Passed')

if __name__ == '__main__':
    test_chat()
