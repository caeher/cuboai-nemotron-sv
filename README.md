# practica-nemotron

Proyecto Python con entorno virtual aislado mediante `venv`.

## Requisitos

- Python 3.13 o superior

## Configuración del entorno virtual

Si aún no existe el entorno virtual, créalo desde la raíz del proyecto:

```powershell
python -m venv venv
```

### Activar el entorno (Windows)

**PowerShell:**

```powershell
.\venv\Scripts\Activate.ps1
```

**CMD:**

```cmd
venv\Scripts\activate.bat
```

**Git Bash / Linux / macOS:**

```bash
source venv/Scripts/activate
```

Cuando el entorno esté activo, verás el prefijo `(venv)` en la terminal.

### Desactivar el entorno

```powershell
deactivate
```

> **Nota (PowerShell):** si aparece un error de política de ejecución al activar, ejecuta una vez:
>
> ```powershell
> Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
> ```

## Gestión de dependencias

Con el entorno virtual **activado**, instala los paquetes que necesites:

```powershell
pip install nombre-del-paquete
```

### Congelar dependencias (`freeze`)

Para guardar las versiones exactas de los paquetes instalados en un archivo reproducible:

```powershell
pip freeze > requirements.txt
```

Esto genera (o sobrescribe) el archivo `requirements.txt` con todas las dependencias del entorno actual.

### Instalar dependencias desde `requirements.txt`

En un entorno nuevo o en otra máquina, con el virtualenv activado:

```powershell
pip install -r requirements.txt
```

### Actualizar dependencias

1. Instala o actualiza paquetes con `pip install`.
2. Vuelve a congelar el estado:

```powershell
pip freeze > requirements.txt
```
