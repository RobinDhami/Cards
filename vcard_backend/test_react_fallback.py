from django.test import SimpleTestCase


class ReactFallbackTests(SimpleTestCase):
    def test_new_dashboard_subroute_renders_the_react_app(self):
        response = self.client.get('/dashboard/future-section/')

        self.assertEqual(response.status_code, 200)

    def test_api_paths_are_not_captured_by_the_react_fallback(self):
        response = self.client.get('/api/not-a-real-endpoint/')

        self.assertEqual(response.status_code, 404)
