import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { registerCustomer, checkClientIdExists } from "../../services/authService"
import type { Customer } from "../../models/Customers"
import "./auth.css"

interface FieldErrors {
  firstName?: string
  lastName?: string
  clientId?: string
  password?: string
  phone?: string
  email?: string
}

const MIN_PASSWORD_LENGTH = 5
const ISRAEL_PHONE_REGEX = /^0(5\d|2|3|4|6|7|8|9)\d{7}$/

function isValidIsraeliId(id: string): boolean {
  const digits = id.trim()
  if (!/^\d{1,9}$/.test(digits)) return false
  const padded = digits.padStart(9, "0")
  let sum = 0
  for (let i = 0; i < 9; i++) {
    let digit = Number(padded[i]) * ((i % 2) + 1)
    if (digit > 9) digit -= 9
    sum += digit
  }
  return sum % 10 === 0
}

function validate(
  firstName: string,
  lastName: string,
  clientId: string,
  password: string,
  phone: string,
  email: string
): FieldErrors {
  const errors: FieldErrors = {}

  // First name
  const trimmedFirst = firstName.trim()
  if (!trimmedFirst) {
    errors.firstName = "שם פרטי הוא שדה חובה"
  } else if (trimmedFirst.length < 2) {
    errors.firstName = "שם פרטי חייב להכיל לפחות 2 תווים"
  } else if (/[<>"';&|\\]/.test(trimmedFirst)) {
    errors.firstName = "שם פרטי מכיל תווים לא חוקיים"
  }

  // Last name
  const trimmedLast = lastName.trim()
  if (!trimmedLast) {
    errors.lastName = "שם משפחה הוא שדה חובה"
  } else if (trimmedLast.length < 2) {
    errors.lastName = "שם משפחה חייב להכיל לפחות 2 תווים"
  } else if (/[<>"';&|\\]/.test(trimmedLast)) {
    errors.lastName = "שם משפחה מכיל תווים לא חוקיים"
  }

  // Israeli ID (format only — duplicate check is async via onBlur)
  const trimmedId = clientId.trim()
  if (!trimmedId) {
    errors.clientId = "תעודת זהות היא שדה חובה"
  } else if (!isValidIsraeliId(trimmedId)) {
    errors.clientId = "תעודת זהות אינה תקינה"
  }

  // Password
  if (!password) {
    errors.password = "סיסמה היא שדה חובה"
  } else if (password.length < MIN_PASSWORD_LENGTH) {
    errors.password = `הסיסמה חייבת להכיל לפחות ${MIN_PASSWORD_LENGTH} תווים`
  }

  // Phone
  const trimmedPhone = phone.trim()
  if (!trimmedPhone) {
    errors.phone = "מספר טלפון הוא שדה חובה"
  } else if (!ISRAEL_PHONE_REGEX.test(trimmedPhone.replace(/[\s-]/g, ""))) {
    errors.phone = "מספר טלפון אינו תקין (לדוגמה: 0501234567)"
  }

  // Email (optional)
  const trimmedEmail = email.trim()
  if (trimmedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
    errors.email = "כתובת אימייל אינה תקינה"
  }

  return errors
}

export default function RegisterPage() {
  const [firstName, setFirstName] = useState("")
  const [lastName, setLastName] = useState("")
  const [clientId, setClientId] = useState("")
  const [password, setPassword] = useState("")
  const [phone, setPhone] = useState("")
  const [email, setEmail] = useState("")
  const [error, setError] = useState("")
  const [touched, setTouched] = useState<Record<string, boolean>>({})
  const [loading, setLoading] = useState(false)

  // ClientId duplicate check state
  const [clientIdExists, setClientIdExists] = useState(false)
  const [checkingClientId, setCheckingClientId] = useState(false)

  const navigate = useNavigate()

  const fieldErrors = validate(firstName, lastName, clientId, password, phone, email)

  const showError = (field: keyof FieldErrors): string | undefined => {
    return touched[field] ? fieldErrors[field] : undefined
  }

  const handleBlur = async (field: string) => {
    setTouched((prev) => ({ ...prev, [field]: true }))

    // When leaving the clientId field and it's valid — check if it exists
    if (field === "clientId") {
      const trimmedId = clientId.trim()
      if (trimmedId && isValidIsraeliId(trimmedId)) {
        setCheckingClientId(true)
        setClientIdExists(false)
        try {
          const exists = await checkClientIdExists(trimmedId)
          setClientIdExists(exists)
        } catch {
          // Ignore — allow registration if check fails
        } finally {
          setCheckingClientId(false)
        }
      } else {
        setClientIdExists(false)
      }
    }
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError("")

    setTouched({ firstName: true, lastName: true, clientId: true, password: true, phone: true, email: true })

    if (Object.keys(fieldErrors).length > 0) return
    if (clientIdExists) return

    const newCustomer: Customer = {
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      clientId: clientId.trim(),
      password,
      phone: phone.trim(),
      email: email.trim() || undefined,
    }

    try {
      setLoading(true)
      await registerCustomer(newCustomer)
      navigate("/login")
    } catch {
      setError("שגיאה בהרשמה. נסי שוב.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <h1>הרשמה</h1>
      <form onSubmit={handleSubmit} noValidate>
        <label className={showError("firstName") ? "label-has-error" : ""}>
          שם פרטי (שם משתמש)
          <input
            type="text"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            onBlur={() => handleBlur("firstName")}
            autoComplete="given-name"
          />
          {showError("firstName") && <span className="field-error">{showError("firstName")}</span>}
        </label>

        <label className={showError("lastName") ? "label-has-error" : ""}>
          שם משפחה
          <input
            type="text"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            onBlur={() => handleBlur("lastName")}
            autoComplete="family-name"
          />
          {showError("lastName") && <span className="field-error">{showError("lastName")}</span>}
        </label>

        <label className={(showError("clientId") || clientIdExists) ? "label-has-error" : ""}>
          תעודת זהות
          <input
            type="text"
            value={clientId}
            onChange={(e) => { setClientId(e.target.value); setClientIdExists(false) }}
            onBlur={() => handleBlur("clientId")}
            autoComplete="off"
          />
          {checkingClientId && <span className="field-info">בודק תעודת זהות...</span>}
          {showError("clientId") && <span className="field-error">{showError("clientId")}</span>}
          {!showError("clientId") && clientIdExists && (
            <span className="field-error">תעודת זהות זו כבר קיימת במערכת. אנא הזן ת.ז. אחרת.</span>
          )}
        </label>

        <label className={showError("password") ? "label-has-error" : ""}>
          סיסמה
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onBlur={() => handleBlur("password")}
            autoComplete="new-password"
          />
          {showError("password") && <span className="field-error">{showError("password")}</span>}
        </label>

        <label className={showError("phone") ? "label-has-error" : ""}>
          טלפון
          <input
            type="text"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            onBlur={() => handleBlur("phone")}
            autoComplete="tel"
          />
          {showError("phone") && <span className="field-error">{showError("phone")}</span>}
        </label>

        <label className={showError("email") ? "label-has-error" : ""}>
          אימייל (לא חובה)
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onBlur={() => handleBlur("email")}
            autoComplete="email"
          />
          {showError("email") && <span className="field-error">{showError("email")}</span>}
        </label>

        <button type="submit" disabled={loading || checkingClientId || clientIdExists}>
          {loading ? "שולח..." : "הרשם"}
        </button>
        {error && <p className="error">{error}</p>}
      </form>
    </div>
  )
}
