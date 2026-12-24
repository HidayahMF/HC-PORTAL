import { useCallback, useEffect, useMemo, useState } from "react";
import { jsPDF } from "jspdf";
import { fetchAllSimEmployees } from "../services/monitoring";
import Card from "../components/ui/Card";
import Badge from "../components/ui/Badge";
import IconButton from "../components/ui/IconButton";
import Button from "../components/ui/Button";
import PageHeader from "../components/ui/PageHeader";
import StatCard from "../components/ui/StatCard";
import Input from "../components/ui/Input";
import Select from "../components/ui/Select";
import DataTable from "../components/ui/DataTable";
import ErrorState from "../components/ui/ErrorState";
import Avatar from "../components/Avatar";
import logoBmc from "../../../assets/logobmcwithprecision.png";

function getSimStatus(sisaHari) {
    if (sisaHari == null) return null;
    if (sisaHari < 0) return { label: "Expired", variant: "danger" };
    if (sisaHari <= 7) return { label: "Kritis", variant: "danger" };
    if (sisaHari <= 14) return { label: "Mendesak", variant: "warning" };
    if (sisaHari <= 30) return { label: "Perlu Diperhatikan", variant: "info" };
    return { label: "Aman", variant: "success" };
}

const STATUS_FILTERS = [
    { key: "all", label: "Semua" },
    { key: "aman", label: "Aman" },
    { key: "expired", label: "Expired" },
    { key: "segeraExpired", label: "Segera Expired (≤ 15 Hari)" },
];

function minSisa(emp) {
    return Math.min(...[emp.simc?.sisa_hari, emp.sima?.sisa_hari].filter((n) => n != null));
}

function matchesStatus(min, key) {
    if (min == null) return false;
    switch (key) {
        case "expired":
            return min < 0;
        case "aman":
            return min > 15;
        case "segeraExpired":
            return min >= 0 && min <= 15;
        default:
            return true;
    }
}

export default function MonitoringSimPage() {
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [simFilter, setSimFilter] = useState("all");
    const [divisiFilter, setDivisiFilter] = useState("all");
    const [sortKey, setSortKey] = useState("sisa");
    const [exporting, setExporting] = useState(false);

    const fetchAll = useCallback(async () => {
        // Ambil semua halaman pagination agar dataset lengkap (bukan cuma 50 pertama).
        const rows = await fetchAllSimEmployees();

        return rows.map((r) => ({
            key: `${r.nama}|${r.divisi || ""}|${r.no_hp || ""}`,
            nip: r.nip || "",
            nama: r.nama,
            divisi: r.divisi || "",
            no_hp: r.no_hp || "",
            simc: r.simc_sisa != null ? { tgl: r.simc_tgl, sisa_hari: r.simc_sisa } : null,
            sima: r.sima_sisa != null ? { tgl: r.sima_tgl, sisa_hari: r.sima_sisa } : null,
        }));
    }, []);

    useEffect(() => {
        let cancelled = false;
        fetchAll()
            .then((merged) => {
                if (!cancelled) setEmployees(merged);
            })
            .catch((err) => {
                if (cancelled) return;
                setError(err?.response?.data?.message || err.message || "Gagal memuat data monitoring");
                setEmployees([]);
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });
        return () => {
            cancelled = true;
        };
    }, [fetchAll]);

    const handleRefresh = useCallback(async () => {
        setLoading(true);
        setError("");
        try {
            const merged = await fetchAll();
            setEmployees(merged);
        } catch (err) {
            setError(err?.response?.data?.message || err.message || "Gagal memuat data monitoring");
            setEmployees([]);
        }
        setLoading(false);
    }, [fetchAll]);

    const stats = useMemo(() => {
        let expired = 0,
            segeraExpired = 0,
            aman = 0,
            tanpa = 0;
        employees.forEach((e) => {
            const min = minSisa(e);
            if (min == null) {
                tanpa += 1;
                return;
            }
            if (min < 0) expired++;
            else if (min <= 15) segeraExpired++;
            else aman++;
        });
        return { total: employees.length, expired, segeraExpired, aman, tanpa };
    }, [employees]);

    const divisions = useMemo(() => {
        const d = new Set();
        for (const e of employees) if (e.divisi) d.add(e.divisi);
        return Array.from(d).sort((a, b) => a.localeCompare(b));
    }, [employees]);

    const filtered = useMemo(() => {
        const q = search.trim().toLowerCase();
        const rows = employees.filter((e) => {
            if (!matchesStatus(minSisa(e), statusFilter)) return false;
            if (simFilter === "simc" && !e.simc) return false;
            if (simFilter === "sima" && !e.sima) return false;
            if (divisiFilter !== "all" && e.divisi !== divisiFilter) return false;
            if (!q) return true;
            return e.nama.toLowerCase().includes(q) || e.divisi.toLowerCase().includes(q) || e.no_hp.includes(q);
        });

        return rows.sort((a, b) => {
            if (sortKey === "nama") return a.nama.localeCompare(b.nama);
            if (sortKey === "divisi") return a.divisi.localeCompare(b.divisi);
            return (minSisa(a) ?? 99999) - (minSisa(b) ?? 99999);
        });
    }, [employees, search, statusFilter, simFilter, divisiFilter, sortKey]);

    const statTone = { all: "brand", aman: "success", expired: "danger", segeraExpired: "warning" };

    function formatNow() {
        return new Intl.DateTimeFormat("id-ID", {
            timeZone: "Asia/Jakarta", day: "2-digit", month: "2-digit", year: "numeric",
            hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false,
        }).format(new Date()).replace(",", "");
    }

    function formatSimDate(value) {
        if (!value) return "-";
        const match = String(value).match(/^(\d{2})-(\d{2})-(\d{4})$/);
        return match ? value : String(value);
    }

    function simPdfLines(sim) {
        if (!sim) return ["Data tidak tersedia"];
        const days = Number(sim.sisa_hari);
        if (days < 0) return [formatSimDate(sim.tgl), `Terlambat ${Math.abs(days)} hari`];
        if (days === 0) return [formatSimDate(sim.tgl), "Berakhir hari ini"];
        return [formatSimDate(sim.tgl), `Sisa ${days} hari`];
    }

    function statusColor(status) {
        if (status === "Expired") return [185, 28, 28];
        if (status === "Kritis") return [194, 65, 12];
        if (status === "Perlu Diperhatikan") return [161, 98, 7];
        if (status === "Aman") return [21, 128, 61];
        return [100, 116, 139];
    }

    function exportPdf() {
        if (filtered.length === 0) return;
        setExporting(true);
        try {
            const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
            const margin = 11;
            const pageWidth = doc.internal.pageSize.getWidth();
            const pageHeight = doc.internal.pageSize.getHeight();
            const columns = [
                { label: "No", width: 9 }, { label: "NIP", width: 22 }, { label: "Nama Karyawan", width: 49 },
                { label: "Divisi", width: 35 }, { label: "SIM C", width: 43 }, { label: "SIM A", width: 43 },
                { label: "Status Keseluruhan", width: 34 }, { label: "Sisa Hari Terdekat", width: 35 },
            ];
            const tableWidth = columns.reduce((sum, column) => sum + column.width, 0);
            const generatedAt = formatNow();
            const filterLabel = statusFilter === "all" ? "Semua" : STATUS_FILTERS.find((f) => f.key === statusFilter)?.label || statusFilter;
            const simLabel = simFilter === "all" ? "Semua jenis SIM" : simFilter.toUpperCase();
            const divisionLabel = divisiFilter === "all" ? "Semua divisi" : divisiFilter;
            const summary = { total: filtered.length, expired: 0, segeraExpired: 0, aman: 0 };
            filtered.forEach((employee) => {
                const min = minSisa(employee);
                if (min == null) return;
                if (min < 0) summary.expired += 1;
                else if (min <= 15) summary.segeraExpired += 1;
                else summary.aman += 1;
            });
            const drawFooter = (page, total) => {
                doc.setFont("helvetica", "normal"); doc.setFontSize(7); doc.setTextColor(100, 116, 139);
                doc.text("Dokumen Internal – PT Braja Mukti Cakra", margin, pageHeight - 5);
                doc.text(`Dicetak pada: ${generatedAt} WIB`, pageWidth / 2, pageHeight - 5, { align: "center" });
                doc.text(`Halaman ${page} dari ${total}`, pageWidth - margin, pageHeight - 5, { align: "right" });
            };
            const drawTableHeader = (y) => {
                doc.setFillColor(20, 43, 105);
                doc.setTextColor(255, 255, 255);
                doc.rect(margin, y, tableWidth, 8, "F"); let x = margin;
                doc.setFont("helvetica", "bold"); doc.setFontSize(7.5);
                columns.forEach((column) => { doc.text(column.label, x + 2, y + 5); x += column.width; });
                return y + 8;
            };
            const drawCorporateHeader = (firstPage) => {
                if (firstPage) {
                    doc.addImage(logoBmc, "PNG", margin, 10, 32, 12);
                    doc.setTextColor(22, 45, 92); doc.setFont("helvetica", "bold"); doc.setFontSize(11);
                    doc.text("PT BRAJA MUKTI CAKRA", margin + 37, 15);
                    doc.setFont("helvetica", "normal"); doc.setFontSize(7); doc.setTextColor(100, 116, 139);
                    doc.text("Human Capital – Employee Driving License Monitoring", margin + 37, 20);
                    doc.setFont("helvetica", "bold"); doc.setFontSize(14); doc.setTextColor(22, 45, 92);
                    doc.text("LAPORAN MONITORING MASA BERLAKU SIM KARYAWAN", margin, 32);
                    doc.setFont("helvetica", "normal"); doc.setFontSize(8); doc.setTextColor(100, 116, 139);
                    doc.text(`Generate: ${generatedAt} WIB  •  INTERNAL`, pageWidth - margin, 32, { align: "right" });
                    doc.setDrawColor(22, 45, 92); doc.line(margin, 36, pageWidth - margin, 36);
                    doc.setFontSize(8); doc.setTextColor(51, 65, 85);
                    doc.text(`Status SIM: ${filterLabel}`, margin, 42); doc.text(`Jenis SIM: ${simLabel}`, margin + 58, 42);
                    doc.text(`Divisi: ${divisionLabel}`, margin + 112, 42); doc.text(`Jumlah data: ${filtered.length}`, pageWidth - margin, 42, { align: "right" });
                    doc.text("Tanggal acuan: hari ini (Asia/Jakarta)", margin, 47);
                    let x = margin; const items = [["Semua", summary.total, [22,45,92]], ["Aman", summary.aman, [21,128,61]], ["Expired", summary.expired, [185,28,28]], ["Segera Expired (≤ 15 Hari)", summary.segeraExpired, [194,65,12]]];
                    const cardWidth = tableWidth / items.length - 2;
                    items.forEach(([label, value, color]) => { doc.setFillColor(241,245,249); doc.rect(x, 52, cardWidth, 12, "F"); doc.setTextColor(...color); doc.setFont("helvetica", "bold"); doc.setFontSize(11); doc.text(String(value), x + 3, 58); doc.setFont("helvetica", "normal"); doc.setFontSize(6.5); doc.text(label, x + 3, 62); x += cardWidth + 2; });
                    return 70;
                }
                doc.setTextColor(22,45,92); doc.setFont("helvetica", "bold"); doc.setFontSize(9); doc.text("LAPORAN MONITORING MASA BERLAKU SIM KARYAWAN", margin, 12);
                doc.setDrawColor(22,45,92); doc.line(margin, 15, pageWidth - margin, 15);
                return 19;
            };
            let y = drawCorporateHeader(true);
            y = drawTableHeader(y);
            doc.setFont("helvetica", "normal"); doc.setFontSize(7.5); doc.setTextColor(30, 41, 59);
            filtered.forEach((employee, index) => {
                const min = minSisa(employee);
                const status = getSimStatus(min)?.label || "-";
                const simValue = (sim) => simPdfLines(sim).join("\n");
                const values = [String(index + 1), employee.nip || "-", employee.nama || "-", employee.divisi || "-", simValue(employee.simc), simValue(employee.sima), status, min == null ? "Data tidak tersedia" : min < 0 ? `Terlambat ${Math.abs(min)} hari` : min === 0 ? "Berakhir hari ini" : `Sisa ${min} hari`];
                const lines = values.map((value, columnIndex) => doc.splitTextToSize(value, columns[columnIndex].width - 4));
                const rowHeight = Math.max(10, ...lines.map((line) => line.length * 3.2 + 3));
                if (y + rowHeight > pageHeight - 10) {
                    doc.addPage();
                    y = drawCorporateHeader(false); y = drawTableHeader(y);
                }
                if (index % 2 === 0) { doc.setFillColor(241,245,249); doc.rect(margin, y, tableWidth, rowHeight, "F"); }
                let x = margin; lines.forEach((line, columnIndex) => { doc.setTextColor(...(columnIndex === 6 ? statusColor(status) : [30,41,59])); doc.text(line, x + 2, y + 4); x += columns[columnIndex].width; });
                doc.setDrawColor(209,213,219);
                doc.line(margin, y + rowHeight, margin + tableWidth, y + rowHeight);
                y += rowHeight;
            });
            const totalPages = doc.getNumberOfPages();
            for (let page = 1; page <= totalPages; page += 1) { doc.setPage(page); drawFooter(page, totalPages); }
            doc.save(`monitoring-sim-karyawan-${new Date().toISOString().slice(0, 10)}.pdf`);
        } finally {
            setExporting(false);
        }
    }

    function SimCell({ sim }) {
        if (!sim) return <span className="text-txt-placeholder">-</span>;
        const st = getSimStatus(sim.sisa_hari);
        return (
            <div className="flex flex-col gap-1">
                <span className="font-mono text-[13px] text-txt-secondary">{sim.tgl}</span>
                <span>
                    <Badge variant={st.variant}>{st.label}</Badge>
                </span>
            </div>
        );
    }

    return (
        <div className="space-y-5">
            <PageHeader
                title="Monitoring SIM"
                description="Pantau masa berlaku SIM A & SIM C seluruh karyawan"
                actions={
                    <>
                        <Button icon="file" variant="secondary" onClick={exportPdf} disabled={loading || exporting || filtered.length === 0}>
                            {exporting ? "Menyiapkan..." : "Download PDF"}
                        </Button>
                        <IconButton icon="refresh" label="Segarkan data" variant="outline" onClick={handleRefresh} disabled={loading} />
                    </>
                }
            />

            {/* Stat cards = filter */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {STATUS_FILTERS.map((f) => {
                    const value = f.key === "all" ? stats.total : stats[f.key];
                    return (
                        <StatCard
                            key={f.key}
                            label={f.label}
                            value={value}
                            tone={statTone[f.key]}
                            active={statusFilter === f.key}
                            onClick={() => setStatusFilter(f.key)}
                        />
                    );
                })}
            </div>

            {/* Filter & sort */}
            <Card className="p-4">
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="lg:col-span-1">
                        <Input
                            label="Cari"
                            icon="search"
                            placeholder="Nama, divisi, atau No. HP"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full"
                        />
                    </div>
                    <Select
                        label="Jenis SIM"
                        value={simFilter}
                        onChange={(e) => setSimFilter(e.target.value)}
                        options={[
                            { value: "all", label: "Semua" },
                            { value: "simc", label: "SIM C" },
                            { value: "sima", label: "SIM A" },
                        ]}
                    />
                    <Select
                        label="Divisi"
                        value={divisiFilter}
                        onChange={(e) => setDivisiFilter(e.target.value)}
                        options={[{ value: "all", label: "Semua Divisi" }, ...divisions.map((d) => ({ value: d, label: d }))]}
                    />
                    <Select
                        label="Urutkan"
                        value={sortKey}
                        onChange={(e) => setSortKey(e.target.value)}
                        options={[
                            { value: "sisa", label: "Sisa hari (terdekat)" },
                            { value: "divisi", label: "Divisi" },
                        ]}
                    />
                </div>
            </Card>

            {error && <ErrorState title="Gagal memuat data" description={error} onRetry={handleRefresh} />}

            {!error && (
                <DataTable
                    loading={loading}
                    rows={filtered}
                    rowKey={(r) => r.key}
                    minWidth={860}
                    emptyIcon="users"
                    emptyTitle={employees.length === 0 ? "Belum ada data karyawan" : "Karyawan tidak ditemukan"}
                    emptyDescription={
                        employees.length === 0
                            ? "Tidak ada karyawan aktif dengan tanggal SIM A / SIM C."
                            : "Tidak ada yang cocok dengan filter atau pencarian Anda."
                    }
                    footer={
                        <div className="flex items-center justify-between">
                            <span className="text-[13px] text-txt-muted">{filtered.length} karyawan</span>
                            <span className="text-[13px] text-txt-muted">
                                {stats.expired} expired • {stats.segeraExpired} segera expired
                            </span>
                        </div>
                    }
                    columns={[
                        {
                            key: "nama",
                            header: "Karyawan",
                            className: "min-w-[220px]",
                            render: (e) => (
                                <div className="flex items-center gap-3">
                                    <Avatar name={e.nama} size={32} />
                                    <div className="min-w-0">
                                        <div className="truncate text-sm font-semibold text-txt">{e.nama}</div>
                                        <div className="truncate font-mono text-xs text-txt-muted">{e.no_hp || "-"}</div>
                                    </div>
                                </div>
                            ),
                        },
                        { key: "divisi", header: "Divisi", render: (e) => <span className="text-[13px] text-txt-secondary">{e.divisi || "-"}</span> },
                        { key: "simc", header: "SIM C", render: (e) => <SimCell sim={e.simc} /> },
                        { key: "sima", header: "SIM A", render: (e) => <SimCell sim={e.sima} /> },
                        {
                            key: "status",
                            header: "Status",
                            render: (e) => {
                                const st = getSimStatus(minSisa(e));
                                return st ? <Badge variant={st.variant} dot>{st.label}</Badge> : <span className="text-txt-placeholder">-</span>;
                            },
                        },
                        {
                            key: "sisa",
                            header: "Sisa Hari",
                            render: (e) => {
                                const min = minSisa(e);
                                if (min == null) return <span className="text-txt-placeholder">-</span>;
                                const st = getSimStatus(min);
                                return <span className={`font-mono text-[13px] font-semibold ${st.variant === "danger" ? "text-danger" : st.variant === "warning" ? "text-warning" : st.variant === "info" ? "text-info" : "text-success"}`}>{min} hari</span>;
                            },
                        },
                    ]}
                />
            )}
        </div>
    );
}
