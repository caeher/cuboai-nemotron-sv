from pathlib import Path

import pandas as pd

DATA_DIR = Path(__file__).parent / "data" / "data"
PARQUET_PATTERN = "train-*.parquet"
SAMPLE_ROWS = 5


def main() -> None:
    parquet_files = sorted(DATA_DIR.glob(PARQUET_PATTERN))

    if not parquet_files:
        raise FileNotFoundError(
            f"No se encontraron archivos parquet en {DATA_DIR}. "
            "Ejecuta download.py primero para descargar el dataset."
        )

    print(f"Archivos encontrados: {len(parquet_files)}")
    for path in parquet_files:
        print(f"  - {path.name}")

    df = pd.read_parquet(parquet_files)

    print(f"\nFilas totales: {len(df):,}")
    print(f"Columnas ({len(df.columns)}): {list(df.columns)}")
    print("\nTipos de datos:")
    print(df.dtypes.to_string())

    print(f"\nPrimeras {SAMPLE_ROWS} filas:")
    pd.set_option("display.max_columns", None)
    pd.set_option("display.width", None)
    pd.set_option("display.max_colwidth", 80)
    print(df.head(SAMPLE_ROWS).to_string(index=False))


if __name__ == "__main__":
    main()
