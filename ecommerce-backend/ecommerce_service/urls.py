from django.contrib import admin
from django.urls import path, include
from . import admin_config  # Apply admin custom settings

urlpatterns = [
    path('ecommerce/admin/', admin.site.urls),
    path('ecommerce/api/menu/', include('apps.inventario.urls')),  # Inventario (productos, categorías)

    # Auth Service Endpoints (Merged)
    path('auth/api/authentication/', include('apps.authentication.urls')),
    path('auth/api/users/', include('apps.users.urls')),
    path('auth/api/roles/', include('apps.roles.urls')),

    path('ecommerce/api/pos/', include('apps.pos.urls')),
    path('ecommerce/api/orders/', include('apps.orders.urls')),
    path('ecommerce/api/payments/', include('apps.payments.urls')),
    path('ecommerce/api/hardware/', include('apps.printer.urls')),
    path('ecommerce/api/customers/', include('apps.customers.urls')),
    path('ecommerce/api/loyalty/', include('apps.loyalty.urls')),
    path('ecommerce/api/integrations/', include('apps.integrations.urls')), # Light API
    path('ecommerce/api/sri/', include('apps.sri.urls')),

]

from django.conf import settings
from django.conf.urls.static import static

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
