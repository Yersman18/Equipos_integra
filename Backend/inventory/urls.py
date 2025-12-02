# c:\Users\SISTEMAS INTEGRA\Proyecto Gestion de equipos\Backend\inventory\urls.py

from django.urls import path
from rest_framework.authtoken import views as authtoken_views
from .views import (
    SedeListCreateAPIView, SedeRetrieveUpdateDestroyAPIView,
    EquipoListCreateAPIView, EquipoRetrieveUpdateDestroyAPIView,
    MantenimientoListCreateAPIView, MantenimientoRetrieveUpdateDestroyAPIView,
    PerifericoListCreateAPIView, PerifericoRetrieveUpdateDestroyAPIView,
    LicenciaListCreateAPIView, LicenciaRetrieveUpdateDestroyAPIView,
    PasisalvoListCreateAPIView, PasisalvoRetrieveUpdateDestroyAPIView,
    DashboardStatsView, HistorialPerifericoListAPIView
)

urlpatterns = [
    # URLs para Sedes
    path('sedes/', SedeListCreateAPIView.as_view(), name='sede-list-create'),
    path('sedes/<int:pk>/', SedeRetrieveUpdateDestroyAPIView.as_view(), name='sede-detail'),

    # URLs para Equipos
    path('equipos/', EquipoListCreateAPIView.as_view(), name='equipo-list-create'),
    path('equipos/<int:pk>/', EquipoRetrieveUpdateDestroyAPIView.as_view(), name='equipo-detail'),

    # URLs para Mantenimientos
    path('mantenimientos/', MantenimientoListCreateAPIView.as_view(), name='mantenimiento-list-create'),
    path('mantenimientos/<int:pk>/', MantenimientoRetrieveUpdateDestroyAPIView.as_view(), name='mantenimiento-detail'),

    # URLs para Perifericos
    path('perifericos/', PerifericoListCreateAPIView.as_view(), name='periferico-list-create'),
    path('perifericos/<int:pk>/', PerifericoRetrieveUpdateDestroyAPIView.as_view(), name='periferico-detail'),
    path('perifericos/historial/', HistorialPerifericoListAPIView.as_view(), name='historial-periferico-list'),

    # URLs para Licencias
    path('licencias/', LicenciaListCreateAPIView.as_view(), name='licencia-list-create'),
    path('licencias/<int:pk>/', LicenciaRetrieveUpdateDestroyAPIView.as_view(), name='licencia-detail'),

    # URLs para Paz y Salvo
    path('pasisalvos/', PasisalvoListCreateAPIView.as_view(), name='pasisalvo-list-create'),
    path('pasisalvos/<int:pk>/', PasisalvoRetrieveUpdateDestroyAPIView.as_view(), name='pasisalvo-detail'),

    # URL para obtener el token de autenticación
    path('api-token-auth/', authtoken_views.obtain_auth_token, name='api_token_auth'),

    # URL para las estadísticas del Dashboard
    path('dashboard/stats/', DashboardStatsView.as_view(), name='dashboard-stats'),
]
