import { useState, useEffect } from 'react'
import { getStaffDashboard } from '../../api/reportsApi'
import { useAuth } from '../../contexts/AuthContext'
import { Link } from 'react-router-dom'
import AppointmentDetailModal from '../../components/AppointmentDetailModal'
import { getVietnamMinutes, toMinutes } from '../../utils/date'

const getShiftStatus = (shift, nowMinutes) => {
  const start = toMinutes(shift.start_time)
  const end = toMinutes(shift.end_time)

  if (nowMinutes < start) {
    return {
      label: 'Sắp bắt đầu',
      badge: 'bg-amber-500 text-white',
      card: 'bg-amber-50 border-amber-100',
      title: 'text-amber-900',
      text: 'text-amber-700',
      note: 'text-amber-600',
    }
  }
  if (nowMinutes >= end) {
    return {
      label: 'Đã kết thúc',
      badge: 'bg-gray-400 text-white',
      card: 'bg-gray-50 border-gray-200 opacity-70',
      title: 'text-gray-700',
      text: 'text-gray-500',
      note: 'text-gray-400',
    }
  }
  return {
    label: 'Đang làm việc',
    badge: 'bg-pink-600 text-white',
    card: 'bg-pink-50 border-pink-100',
    title: 'text-pink-900',
    text: 'text-pink-700',
    note: 'text-pink-600',
  }
}

const StaffDashboard = () => {
  const { user } = useAuth()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [detailId, setDetailId] = useState(null)
  const [nowMinutes, setNowMinutes] = useState(getVietnamMinutes)

  const fetchStats = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await getStaffDashboard()
      setData(res.data.data)
    } catch (err) {
      setError(err.response?.data?.message || 'Không thể tải số liệu bảng điều khiển nhân viên.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchStats()
  }, [])

  useEffect(() => {
    const timer = setInterval(() => {
      setNowMinutes(getVietnamMinutes())
    }, 60_000)
    return () => clearInterval(timer)
  }, [])

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 bg-gray-200 rounded w-1/4"></div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-32 bg-gray-200 rounded-2xl"></div>
          ))}
        </div>
      </div>
    )
  }

  const todayApts = data?.my_appointments_today || []
  const completedToday = todayApts.filter((a) => a.status === 'completed').length

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Xin chào, <span className="text-pink-600">{user?.full_name}</span>!
        </h1>
        <p className="text-sm text-gray-500 mt-1">Chào mừng bạn đến với Bảng điều khiển nhân viên</p>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm">
          {error}
        </div>
      )}

      {/* 3 Thẻ số liệu */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Link
          to="/staff/appointments?date=today"
          className="block bg-white rounded-2xl border border-gray-200 p-5 shadow-xs hover:border-pink-300 hover:shadow-md transition cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl text-pink-600 bg-pink-50">
              📅
            </div>
            <span className="text-xs text-gray-400 group-hover:text-pink-600 transition">Xem lịch →</span>
          </div>
          <p className="text-sm text-gray-500">Lịch của tôi hôm nay</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{todayApts.length} lịch</p>
        </Link>

        <Link
          to="/staff/appointments?date=today&status=completed"
          className="block bg-white rounded-2xl border border-gray-200 p-5 shadow-xs hover:border-pink-300 hover:shadow-md transition cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl text-emerald-600 bg-emerald-50">
              ✅
            </div>
            <span className="text-xs text-gray-400 group-hover:text-pink-600 transition">Xem lịch →</span>
          </div>
          <p className="text-sm text-gray-500">Đã hoàn thành hôm nay</p>
          <p className="text-2xl font-bold text-emerald-600 mt-1">{completedToday} lịch</p>
        </Link>

        <Link
          to="/staff/appointments?range=month&status=completed"
          className="block bg-white rounded-2xl border border-gray-200 p-5 shadow-xs hover:border-pink-300 hover:shadow-md transition cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl text-pink-600 bg-pink-50">
              🏆
            </div>
            <span className="text-xs text-gray-400 group-hover:text-pink-600 transition">Xem lịch →</span>
          </div>
          <p className="text-sm text-gray-500">Đã làm trong tháng này</p>
          <p className="text-2xl font-bold text-pink-600 mt-1">{data?.completed_this_month || 0} lịch</p>
        </Link>
      </div>

      {/* Thông tin ca làm việc hôm nay */}
      <Link
        to="/staff/shifts"
        className="block bg-white p-5 rounded-2xl border border-gray-200 shadow-xs hover:border-pink-300 hover:shadow-md transition cursor-pointer group"
      >
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base font-semibold text-gray-900">Ca làm việc hôm nay</h2>
          <span className="text-xs font-medium text-pink-600 group-hover:underline">Ca làm của tôi →</span>
        </div>
        {data?.my_shift_today ? (() => {
          const shiftStatus = getShiftStatus(data.my_shift_today, nowMinutes)
          return (
            <div className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl border transition ${shiftStatus.card}`}>
              <div>
                <p className={`font-bold text-lg ${shiftStatus.title}`}>{data.my_shift_today.shift_name}</p>
                <p className={`text-sm mt-0.5 ${shiftStatus.text}`}>
                  Thời gian: <span className="font-medium">{data.my_shift_today.start_time.slice(0, 5)} - {data.my_shift_today.end_time.slice(0, 5)}</span>
                </p>
                {data.my_shift_today.notes && (
                  <p className={`text-xs mt-1 italic ${shiftStatus.note}`}>Ghi chú: {data.my_shift_today.notes}</p>
                )}
              </div>
              <span className={`px-3 py-1 rounded-full text-xs font-semibold self-start sm:self-auto ${shiftStatus.badge}`}>
                {shiftStatus.label}
              </span>
            </div>
          )
        })() : (
          <div className="p-6 text-center text-gray-400 bg-gray-50 rounded-xl group-hover:text-pink-600 group-hover:bg-pink-50/40 transition">
            Hôm nay bạn không có phân ca làm việc nào.
          </div>
        )}
      </Link>

      {/* Lịch hôm nay đang chờ xử lý */}
      <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-gray-900">Danh sách chăm sóc hôm nay</h2>
          <Link to="/staff/today" className="text-sm text-pink-600 hover:underline font-medium">
            Mở Kanban toàn màn hình →
          </Link>
        </div>

        {todayApts.length === 0 ? (
          <p className="text-gray-400 text-center py-6">Hôm nay chưa có lịch hẹn nào được phân công cho bạn.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-2.5 font-semibold text-gray-700">Khung giờ</th>
                  <th className="px-4 py-2.5 font-semibold text-gray-700">Thú cưng</th>
                  <th className="px-4 py-2.5 font-semibold text-gray-700">Khách hàng</th>
                  <th className="px-4 py-2.5 font-semibold text-gray-700">Trạng thái</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {todayApts.map((a) => (
                  <tr
                    key={a.id}
                    onClick={() => setDetailId(a.id)}
                    className="hover:bg-pink-50/50 cursor-pointer transition"
                  >
                    <td className="px-4 py-3 font-medium text-gray-900">
                      {a.start_time.slice(0, 5)} - {a.end_time.slice(0, 5)}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-gray-900">{a.pet_name}</p>
                      <p className="text-xs text-gray-500 capitalize">{a.species}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-gray-900">{a.customer_name}</p>
                      <p className="text-xs text-gray-500">{a.customer_phone}</p>
                    </td>
                    <td className="px-4 py-3">
                      <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700">
                        {a.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {detailId && (
        <AppointmentDetailModal
          id={detailId}
          staffMode
          onClose={() => setDetailId(null)}
          onChanged={fetchStats}
        />
      )}
    </div>
  )
}

export default StaffDashboard
