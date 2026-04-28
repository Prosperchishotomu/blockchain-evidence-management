import json
from django.utils.deprecation import MiddlewareMixin
from audit.models import AuditLog

class AuditLogMiddleware(MiddlewareMixin):
    def process_response(self, request, response):
        if request.user.is_authenticated and request.method in ['POST', 'PUT', 'PATCH', 'DELETE']:
            # Capture sensitive actions
            try:
                AuditLog.objects.create(
                    user=request.user,
                    action=f"{request.method} {request.path}",
                    target_type="API_ENDPOINT",
                    details=json.dumps({
                        'method': request.method,
                        'path': request.path,
                        'status_code': response.status_code,
                        'ip_address': self.get_client_ip(request)
                    })
                )
            except Exception:
                pass  # Avoid breaking the main request if logging fails
        return response

    def get_client_ip(self, request):
        x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
        if x_forwarded_for:
            ip = x_forwarded_for.split(',')[0]
        else:
            ip = request.META.get('REMOTE_ADDR')
        return ip
