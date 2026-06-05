import { NextRequest, NextResponse } from 'next/server';
import { getFilteredData } from '@/lib/data';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const departamento = searchParams.get('departamento') || 'all';
    const sexo = searchParams.get('sexo') || 'all';
    const nivel_educativo = searchParams.get('nivel_educativo') || 'all';
    const sin_acceso_financiero = searchParams.get('sin_acceso_financiero') || 'all';
    const search = searchParams.get('search') || '';

    // Fetch up to 2000 filtered rows for export to keep document sizes manageable
    const result = getFilteredData({
      page: 1,
      limit: 2000,
      departamento,
      sexo,
      nivel_educativo,
      sin_acceso_financiero,
      search,
    });

    return NextResponse.json({
      items: result.items,
      total: result.total,
      stats: result.stats,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: 'Error al procesar los datos para exportación.', details: error.message },
      { status: 500 }
    );
  }
}
