import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { useAuth } from "../../contexts/AuthContext"
import { loginCustomer } from "../../services/authService"
import "./auth.css"

interface FieldErrors {
  firstName?: string
  password?: string
}

const MIN_PASSWORD_LENGTH = 5

function validate(firstName: string, password: string): FieldErrors {
  const errors: FieldErrors = {}

  const trimmedFirstName = firstName.trim()
  if (!trimmedFirstName) {
    errors.firstName = "שם משתמש הוא שדה חובה"
  } else if (trimmedFirstName.length < 2) {
    errors.firstName = "שם משתמש חייב להכיל לפחות 2 תווים"
  } else if (/[<>"';&|\\]/.test(trimmedFirstName)) {
    errors.firstName = "שם משתמש מכיל תווים לא חוקיים"
  }

  if (!password) {
    errors.password = "סיסמה היא שדה חובה"
  } else if (password.length < MIN_PASSWORD_LENGTH) {
    errors.password = `הסיסמה חייבת להכיל לפחות ${MIN_PASSWORD_LENGTH} תווים`
  }

  return errors
}

export default function LoginPage() {
  const [firstName, setFirstName] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [touched, setTouched] = useState<{ firstName: boolean; password: boolean }>({
    firstName: false,
    password: false,
  })
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const { login } = useAuth()

  const fieldErrors = validate(firstName, password)

  const showError = (field: keyof FieldErrors): string | undefined => {
    return touched[field] ? fieldErrors[field] : undefined
  }

  const handleBlur = (field: keyof typeof touched) => {
    setTouched((prev) => ({ ...prev, [field]: true }))
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError("")

    // Mark all as touched on submit
    setTouched({ firstName: true, password: true })

    if (Object.keys(fieldErrors).length > 0) return

    try {
      setLoading(true)
      const user = await loginCustomer({ firstName: firstName.trim(), password })
      login(user)
      navigate("/")
    } catch {
      setError("שם משתמש או סיסמה שגויים")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <h1>התחברות</h1>
      <form onSubmit={handleSubmit} noValidate>
        <label className={showError("firstName") ? "label-has-error" : ""}>
          שם משתמש
          <input
            type="text"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            onBlur={() => handleBlur("firstName")}
            autoComplete="username"
          />
          {showError("firstName") && <span className="field-error">{showError("firstName")}</span>}
        </label>

        <label className={showError("password") ? "label-has-error" : ""}>
          סיסמה
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onBlur={() => handleBlur("password")}
            autoComplete="current-password"
          />
          {showError("password") && <span className="field-error">{showError("password")}</span>}
        </label>

        <button type="submit" disabled={loading}>
          {loading ? "בודק..." : "התחבר"}
        </button>
        {error && <p className="error">{error}</p>}
      </form>

      <p>
        עדיין אין לך חשבון?{" "}
        <button
          type="button"
          onClick={() => navigate("/register")}
          style={{ background: "none", border: "none", color: "pink", cursor: "pointer" }}
        >
          הירשם כאן
        </button>
      </p>
    </div>
  )
}
