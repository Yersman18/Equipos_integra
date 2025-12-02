from django.shortcuts import render

# Create your views here.
# c:\Users\SISTEMAS INTEGRA\Proyecto Gestion de equipos\Backend\inventory\views.py

from rest_framework import generics
from rest_framework.response import Response
from rest_framework import status
from rest_framework.views import APIView
from django.utils import timezone
from rest_framework.permissions import IsAuthenticated
from django.contrib.auth.models import User
from .models import Sede, Equipo, Mantenimiento, Periferico, Licencia, Pasisalvo, HistorialPeriferico
from django.db.models import Count
from .serializers import SedeSerializer, EquipoSerializer, MantenimientoSerializer, PerifericoSerializer, LicenciaSerializer, PasisalvoSerializer, HistorialPerifericoSerializer

# Vistas para el modelo Sede
class SedeListCreateAPIView(generics.ListCreateAPIView):
    queryset = Sede.objects.all()
    serializer_class = SedeSerializer
    permission_classes = [IsAuthenticated]

class SedeRetrieveUpdateDestroyAPIView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Sede.objects.all()
    serializer_class = SedeSerializer
    permission_classes = [IsAuthenticated]

# Vistas para el modelo Equipo
class EquipoListCreateAPIView(generics.ListCreateAPIView):
    serializer_class = EquipoSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        """
        Este método filtra los equipos para que los usuarios solo vean
        los equipos de su propia sede. Los superusuarios pueden ver todos.
        """
        user = self.request.user
        if user.is_superuser:
            return Equipo.objects.all()
        
        # El campo 'sede' está en el UserProfile relacionado, no en el usuario.
        if hasattr(user, 'profile') and user.profile.sede:
            return Equipo.objects.filter(sede=user.profile.sede)
        
        return Equipo.objects.none() # No devuelve equipos si el usuario no tiene perfil o sede

class EquipoRetrieveUpdateDestroyAPIView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Equipo.objects.all()
    serializer_class = EquipoSerializer
    permission_classes = [IsAuthenticated]

# Vistas para el modelo Mantenimiento
class MantenimientoListCreateAPIView(generics.ListCreateAPIView):
    serializer_class = MantenimientoSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        """
        Filtra los mantenimientos para que los usuarios solo vean
        los de su propia sede. Los superusuarios pueden ver todos.
        """
        user = self.request.user
        if user.is_superuser:
            return Mantenimiento.objects.all()

        if hasattr(user, 'profile') and user.profile.sede:
            return Mantenimiento.objects.filter(sede=user.profile.sede)
            
        return Mantenimiento.objects.none()

class MantenimientoRetrieveUpdateDestroyAPIView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Mantenimiento.objects.all()
    serializer_class = MantenimientoSerializer
    permission_classes = [IsAuthenticated]

# Vistas para el modelo Periferico
class PerifericoListCreateAPIView(generics.ListCreateAPIView):
    serializer_class = PerifericoSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        """
        Filtra los periféricos para que los usuarios solo vean los
        asociados a equipos de su propia sede. Los superusuarios pueden ver todos.
        """
        user = self.request.user
        if user.is_superuser:
            return Periferico.objects.all()

        if hasattr(user, 'profile') and user.profile.sede:
            # Filtra por la sede del equipo al que el periférico está asociado.
            # Esto excluye periféricos no asignados a ningún equipo.
            return Periferico.objects.filter(equipo_asociado__sede=user.profile.sede)
            
        return Periferico.objects.none()

class PerifericoRetrieveUpdateDestroyAPIView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Periferico.objects.all()
    serializer_class = PerifericoSerializer
    permission_classes = [IsAuthenticated]

    def update(self, request, *args, **kwargs):
        partial = kwargs.pop('partial', False)
        instance = self.get_object()
        
        # Guardamos el estado anterior para comparar
        usuario_anterior = instance.usuario_asignado
        
        serializer = self.get_serializer(instance, data=request.data, partial=partial)
        serializer.is_valid(raise_exception=True)
        usuario_nuevo = serializer.validated_data.get('usuario_asignado', usuario_anterior)

        # Lógica para el historial
        if usuario_anterior != usuario_nuevo:
            # Si había un usuario y ahora no hay (Devolución)
            if usuario_anterior and not usuario_nuevo:
                historial_existente = HistorialPeriferico.objects.filter(periferico=instance, usuario_asignado=usuario_anterior, fecha_devolucion__isnull=True).last()
                if historial_existente:
                    historial_existente.fecha_devolucion = timezone.now()
                    historial_existente.observacion_devolucion = request.data.get('observacion_devolucion', 'Devuelto a inventario.')
                    historial_existente.save()
            
            # Si se asigna a un nuevo usuario (sea desde nulo o desde otro usuario)
            if usuario_nuevo:
                HistorialPeriferico.objects.create(
                    periferico=instance,
                    usuario_asignado=usuario_nuevo,
                    equipo_asociado=serializer.validated_data.get('equipo_asociado')
                )

        self.perform_update(serializer)
        return Response(serializer.data)

# Vistas para el modelo Licencia
class LicenciaListCreateAPIView(generics.ListCreateAPIView):
    serializer_class = LicenciaSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        """
        Filtra las licencias para que los usuarios solo vean las
        asociadas a equipos de su propia sede. Los superusuarios pueden ver todas.
        """
        user = self.request.user
        if user.is_superuser:
            return Licencia.objects.all()

        if hasattr(user, 'profile') and user.profile.sede:
            return Licencia.objects.filter(equipo_asociado__sede=user.profile.sede)
            
        return Licencia.objects.none()

class LicenciaRetrieveUpdateDestroyAPIView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Licencia.objects.all()
    serializer_class = LicenciaSerializer
    permission_classes = [IsAuthenticated]

# Vistas para el modelo Pasisalvo
class PasisalvoListCreateAPIView(generics.ListCreateAPIView):
    queryset = Pasisalvo.objects.all()
    serializer_class = PasisalvoSerializer
    permission_classes = [IsAuthenticated]

# Vista para el Historial de Periféricos
class HistorialPerifericoListAPIView(generics.ListAPIView): 
    queryset = HistorialPeriferico.objects.all()
    serializer_class = HistorialPerifericoSerializer
    permission_classes = [IsAuthenticated]

class DashboardStatsView(APIView):
    """
    Vista para obtener las estadísticas del dashboard.
    Las estadísticas se filtran por la sede del usuario.
    """
    permission_classes = [IsAuthenticated]

    def get(self, request, format=None):
        user = self.request.user
        queryset_equipos = Equipo.objects.all()
        queryset_perifericos = Periferico.objects.all()
        queryset_licencias = Licencia.objects.all()
        queryset_mantenimientos = Mantenimiento.objects.all()

        # Si es superusuario, no aplicamos filtro por sede.
        if user.is_superuser:
            pass # No se aplica filtro adicional a los querysets iniciales
        elif hasattr(user, 'profile') and user.profile.sede:
            sede = user.profile.sede
            queryset_equipos = queryset_equipos.filter(sede=sede)
            queryset_perifericos = queryset_perifericos.filter(equipo_asociado__sede=sede)
            queryset_licencias = queryset_licencias.filter(equipo_asociado__sede=sede)
            queryset_mantenimientos = queryset_mantenimientos.filter(sede=sede)
        else:
            # Si no tiene sede (y no es superusuario), no debe ver nada
            queryset_equipos = Equipo.objects.none()
            queryset_perifericos = Periferico.objects.none()
            queryset_licencias = Licencia.objects.none()
            queryset_mantenimientos = Mantenimiento.objects.none()
        
        # Conteo de equipos por estado técnico
        equipos_por_estado_tecnico = queryset_equipos.values('estado_tecnico').annotate(count=Count('id'))

        # Conteo de equipos por estado de disponibilidad
        equipos_por_disponibilidad = queryset_equipos.values('estado_disponibilidad').annotate(count=Count('id'))

        # Conteo de periféricos por estado de disponibilidad
        perifericos_por_disponibilidad = queryset_perifericos.values('estado_disponibilidad').annotate(count=Count('id'))

        # Conteo de licencias por estado
        licencias_por_estado = queryset_licencias.values('estado').annotate(count=Count('id'))

        # Conteo total de entidades principales
        total_equipos = queryset_equipos.count()
        total_perifericos = queryset_perifericos.count()
        total_mantenimientos_pendientes = queryset_mantenimientos.filter(estado_mantenimiento__in=['Pendiente', 'En proceso']).count()

        stats = {
            'equipos_por_estado_tecnico': list(equipos_por_estado_tecnico),
            'equipos_por_disponibilidad': list(equipos_por_disponibilidad),
            'perifericos_por_disponibilidad': list(perifericos_por_disponibilidad),
            'licencias_por_estado': list(licencias_por_estado),
            'totales': {
                'equipos': total_equipos,
                'perifericos': total_perifericos,
                'mantenimientos_pendientes': total_mantenimientos_pendientes,
            }
        }
        return Response(stats)

    def perform_create(self, serializer):
        colaborador_id = self.request.data.get('colaborador')
        # El usuario que genera el pasisalvo es el usuario autenticado
        generado_por = self.request.user

        try:
            colaborador = User.objects.get(id=colaborador_id)
        except User.DoesNotExist:
            return Response({"detail": "Colaborador no encontrado."}, status=status.HTTP_400_BAD_REQUEST)

        # Lógica para verificar elementos pendientes
        pendientes = []

        # 1. Verificar equipos asignados
        equipos_asignados = Equipo.objects.filter(usuario_asignado=colaborador, estado_disponibilidad='Asignado')
        if equipos_asignados.exists():
            pendientes.append("Tiene equipos asignados:")
            for equipo in equipos_asignados:
                pendientes.append(f"- {equipo.nombre} (Serial: {equipo.serial})")

        # 2. Verificar periféricos asignados
        perifericos_asignados = Periferico.objects.filter(usuario_asignado=colaborador, estado_disponibilidad='Asignado')
        if perifericos_asignados.exists():
            pendientes.append("Tiene periféricos asignados:")
            for periferico in perifericos_asignados:
                pendientes.append(f"- {periferico.nombre} ({periferico.tipo})")

        # 3. Verificar mantenimientos pendientes relacionados con equipos asignados al usuario o donde el usuario es responsable
        mantenimientos_pendientes = Mantenimiento.objects.filter(
            equipo_asociado__usuario_asignado=colaborador,
            estado_mantenimiento__in=['Pendiente', 'En proceso']
        ).distinct() # Usar distinct para evitar duplicados si un equipo tiene varios mantenimientos
        
        if mantenimientos_pendientes.exists():
            pendientes.append("Tiene mantenimientos pendientes asociados a sus equipos:")
            for mtto in mantenimientos_pendientes:
                pendientes.append(f"- Mantenimiento de {mtto.equipo_asociado.nombre} (Estado: {mtto.estado_mantenimiento}, Problema: {mtto.descripcion_problema[:50]}...)")

        estado_pasisalvo = 'Aprobado' if not pendientes else 'Con Pendientes'
        detalles_pendientes_str = "\n".join(pendientes) if pendientes else None

        serializer.save(
            colaborador=colaborador,
            estado=estado_pasisalvo,
            detalles_pendientes=detalles_pendientes_str,
            generado_por=generado_por
        )

class PasisalvoRetrieveUpdateDestroyAPIView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Pasisalvo.objects.all()
    serializer_class = PasisalvoSerializer
    permission_classes = [IsAuthenticated]
