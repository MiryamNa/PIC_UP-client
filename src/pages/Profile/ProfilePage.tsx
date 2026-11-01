import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { useAuth } from "../../contexts/AuthContext"
import { updateCustomer } from "../../services/customerService"
import type { Customer } from "../../models/Customers"
import "./profile.css"

export default function ProfilePage() {
  const { user, setUser } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    phone: "",
    email: "",
    password: "",
  })
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!user) {
      navigate("/login")
      return
    }
    setForm({
      firstName: user.firstName || "",
      lastName: user.lastName || "",
      phone: user.phone || "",
      email: user.email || "",
      password: "",
    })
  }, [user, navigate])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value })
    setError("")
    setSuccess("")
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setSuccess("")

    if (!form.firstName.trim() || !form.lastName.trim() || !form.phone.trim()) {
      setError("שם פרטי, שם משפחה וטלפון הם שדות חובה")
      return
    }

    if (!user) return

    setLoading(true)
    try {
      // שלח את כל השדות — השרת מצפה ל-CustomerDTO מלא
      const updateData: Customer = {
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        phone: form.phone.trim(),
        email: form.email.trim() || undefined,
        clientId: user.clientId,
        password: form.password.trim() || user.password,
      }

      const updatedCustomer: Customer = await updateCustomer(user.clientId, updateData)

      // עדכן את המשתמש ב-AuthContext וב-localStorage
      const mergedUser = { ...user, ...updatedCustomer }
      setUser(mergedUser)
      localStorage.setItem("picup-user", JSON.stringify(mergedUser))

      setSuccess("הפרטים עודכנו בהצלחה!")
      setForm((prev) => ({ ...prev, password: "" }))
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "עדכון הפרטים נכשל, אנא נסה שוב"
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="profile-page">
      <div className="profile-card">
        <h1 className="profile-title">הפרופיל שלי</h1>

        <form className="profile-form" onSubmit={handleSubmit}>
          <div className="profile-field">
            <label htmlFor="firstName">שם פרטי</label>
            <input
              id="firstName"
              name="firstName"
              type="text"
              value={form.firstName}
              onChange={handleChange}
              required
            />
          </div>

          <div className="profile-field">
            <label htmlFor="lastName">שם משפחה</label>
            <input
              id="lastName"
              name="lastName"
              type="text"
              value={form.lastName}
              onChange={handleChange}
              required
            />
          </div>

          <div className="profile-field">
            <label htmlFor="phone">טלפון</label>
            <input
              id="phone"
              name="phone"
              type="tel"
              value={form.phone}
              onChange={handleChange}
              required
            />
          </div>

          <div className="profile-field">
            <label htmlFor="email">אימייל (לא חובה)</label>
            <input
              id="email"
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
            />
          </div>

          <div className="profile-field">
            <label htmlFor="password">סיסמה חדשה (השאר ריק אם אין צורך בשינוי)</label>
            <input
              id="password"
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              placeholder="••••••"
            />
          </div>

          {error && <div className="profile-msg profile-msg--error">{error}</div>}
          {success && <div className="profile-msg profile-msg--success">{success}</div>}

          <button className="profile-submit" type="submit" disabled={loading}>
            {loading ? "שומר..." : "שמור שינויים"}
          </button>
        </form>
      </div>
    </div>
  )
}
