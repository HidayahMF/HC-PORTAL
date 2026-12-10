import { Link, useSearchParams } from 'react-router-dom';
import { Page, Card, DataTable } from '../../components/ui.jsx';
import { useFetch } from '../../api/useFetch.js';

const COLUMNS = [
  { key: 'NIP', label: 'NIP' },
  { key: 'Name', label: 'Nama' },
  { key: 'Jobtitle', label: 'Jabatan' },
  { key: 'Joblevel', label: 'Level' },
  { key: 'DeptName', label: 'Departemen' },
  { key: 'DivisionName', label: 'Divisi' },
  { key: 'Email', label: 'Email' },
];

export default function ResourceDetail() {
  const [searchParams] = useSearchParams();
  const query = searchParams.toString();
  const { data, loading, error } = useFetch(`/manpower/resource/detail${query ? `?${query}` : ''}`, [query]);
  const rows = data?.emp_org_detail || [];

  return (
    <Page
      title="Detail Komposisi"
      subtitle="Daftar karyawan berdasarkan filter organisasi."
      actions={<Link className="btn" to="/hris/manpower/resource">Kembali</Link>}
    >
      <Card>
        {loading && <div className="muted">Memuat...</div>}
        {error && <p className="err">{error}</p>}
        {!loading && !error && (
          <DataTable
            columns={COLUMNS}
            rows={rows}
            rowKey={(row) => row.NIP}
            empty="Data komposisi tidak ditemukan"
            emptyHint="Coba ubah filter divisi, departemen, atau level jabatan."
          />
        )}
      </Card>
    </Page>
  );
}
