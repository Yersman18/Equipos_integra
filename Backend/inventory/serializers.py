from rest_framework import serializers
from .models import Sede, Equipo, Mantenimiento, Periferico, Licencia, Pasisalvo
from .models import HistorialPeriferico # Asegúrate de importar el nuevo modelo


class SedeSerializer(serializers.ModelSerializer):
    class Meta:
        model = Sede
        fields = '__all__'

class EquipoSerializer(serializers.ModelSerializer):
    # Estos campos nos dan información legible de los modelos relacionados
    sede_nombre = serializers.CharField(source='sede.nombre', read_only=True)
    usuario_asignado_username = serializers.CharField(source='usuario_asignado.username', read_only=True, allow_null=True)

    class Meta:
        model = Equipo
        fields = '__all__' # Usamos '__all__' para incluir automáticamente todos los campos del modelo
        read_only_fields = ['sede_nombre', 'usuario_asignado_username'] # Mantenemos estos como solo lectura

class MantenimientoSerializer(serializers.ModelSerializer):
    equipo_asociado_nombre = serializers.CharField(source='equipo_asociado.nombre', read_only=True)
    usuario_responsable_username = serializers.CharField(source='usuario_responsable.username', read_only=True, allow_null=True)
    sede_nombre = serializers.CharField(source='sede.nombre', read_only=True, allow_null=True)

    class Meta:
        model = Mantenimiento
        fields = [
            'id',
            'equipo_asociado',
            'equipo_asociado_nombre',
            'tipo_mantenimiento',
            'usuario_responsable',
            'usuario_responsable_username',
            'fecha_inicio',
            'fecha_finalizacion',
            'estado_mantenimiento',
            'descripcion_problema',
            'acciones_realizadas',
            'repuestos_utilizados',
            'sede',
            'sede_nombre',
            'notas',
            'evidencia',
        ]
        read_only_fields = ['equipo_asociado_nombre', 'usuario_responsable_username', 'sede_nombre']


class PerifericoSerializer(serializers.ModelSerializer):
    usuario_asignado_username = serializers.CharField(source='usuario_asignado.username', read_only=True, allow_null=True)
    equipo_asociado_serial = serializers.CharField(source='equipo_asociado.serial', read_only=True, allow_null=True)

    class Meta:
        model = Periferico
        fields = [
            'id', 'nombre', 'tipo', 'estado_tecnico', 'estado_disponibilidad',
            'usuario_asignado', 'usuario_asignado_username', 'equipo_asociado',
            'equipo_asociado_serial', 'fecha_entrega', 'notas'
        ]
        read_only_fields = ['usuario_asignado_username', 'equipo_asociado_serial']

class LicenciaSerializer(serializers.ModelSerializer):
    equipo_asociado_serial = serializers.CharField(source='equipo_asociado.serial', read_only=True)

    class Meta:
        model = Licencia
        fields = [
            'id', 'equipo_asociado', 'equipo_asociado_serial', 'tipo_licencia',
            'tipo_activacion', 'clave', 'fecha_instalacion', 'estado', 'notas'
        ]
        read_only_fields = ['equipo_asociado_serial']

class PasisalvoSerializer(serializers.ModelSerializer):
    colaborador_username = serializers.CharField(source='colaborador.username', read_only=True)
    generado_por_username = serializers.CharField(source='generado_por.username', read_only=True, allow_null=True)

    class Meta:
        model = Pasisalvo
        fields = '__all__'
        read_only_fields = ['fecha_generacion', 'estado', 'detalles_pendientes', 'colaborador_username', 'generado_por_username']

class HistorialPerifericoSerializer(serializers.ModelSerializer):
    periferico = serializers.StringRelatedField()
    usuario_asignado = serializers.StringRelatedField()
    class Meta:
        model = HistorialPeriferico
        fields = '__all__'