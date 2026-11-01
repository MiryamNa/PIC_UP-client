
import { useEffect, useRef, useState } from "react"
import { useNavigate } from "react-router-dom"
import { useAuth } from "../../contexts/AuthContext"
import { getStats } from "../../services/statsService"
import type { Stats } from "../../models/Stats"

import heroImg1 from "../../assets/4ae48e604149285fd6db749331df3b80.png"
import heroImg2 from "../../assets/88a7340ebc1881318780023d869b2b1d.png"
import heroImg3 from "../../assets/a11c497298c07920d80aa70cbad3d4d2.png"
import logo from "../../assets/logo2.png"
import team from "../../assets/icons/team.png"
import addFile from "../../assets/icons/add-file.png"
import shining from "../../assets/icons/shining.png"
import aiIcon from "../../assets/icons/artificial-intelligence.png"
import family from "../../assets/icons/family-room.png"
import folder from "../../assets/icons/folder.png"
import fast from "../../assets/icons/car.png"
import save from "../../assets/icons/refresh.png"
import control from "../../assets/icons/settings.png"
import camera from "../../assets/icons/camera.png"
import "./home.css"

const heroImages = [heroImg1, heroImg2, heroImg3]

function HeroSlider() {
  const [current, setCurrent] = useState(0)

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrent((prev) => (prev + 1) % heroImages.length)
    }, 5000)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="home-hero-slider">
      {heroImages.map((img, i) => (
        <img
          key={img}
          src={img}
          alt=""
          className={`home-hero-slide ${i === current ? "active" : ""}`}
        />
      ))}
    </div>
  )
}

function AnimateOnScroll({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        setVisible(entry.isIntersecting)
      },
      { threshold: 0.15 }
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <div ref={ref} className={visible ? "in-view" : ""}>
      {children}
    </div>
  )
}

function CountUp({ to }: { to: number }) {
  const [current, setCurrent] = useState(0)
  const ref = useRef<HTMLSpanElement>(null)
  const animFrameRef = useRef<number | null>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          // כל פעם שנכנסים – מתחילים מחדש
          if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current)
          setCurrent(0)

          const duration = 1800
          const startTime = performance.now()

          const tick = (now: number) => {
            const elapsed = now - startTime
            const progress = Math.min(elapsed / duration, 1)
            // easeOutCubic
            const eased = 1 - Math.pow(1 - progress, 3)
            setCurrent(Math.round(eased * to))
            if (progress < 1) {
              animFrameRef.current = requestAnimationFrame(tick)
            }
          }

          animFrameRef.current = requestAnimationFrame(tick)
        } else {
          // כשיוצאים מהמסך – מאפסים כדי שירוץ שוב בפעם הבאה
          if (animFrameRef.current) {
            cancelAnimationFrame(animFrameRef.current)
            animFrameRef.current = null
          }
          setCurrent(0)
        }
      },
      { threshold: 0.4 }
    )

    observer.observe(el)
    return () => {
      observer.disconnect()
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current)
    }
  }, [to])

  return <span ref={ref}>{current.toLocaleString()}+</span>
}

const FALLBACK_STATS: Stats = {
  users: 450,
  albums: 1000,
  photos: 50000,
}

export default function HomePage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [stats, setStats] = useState<Stats>(FALLBACK_STATS)

  useEffect(() => {
    getStats()
      .then(setStats)
      .catch(() => {
        // השאר ערכי ברירת מחדל במקרה של שגיאה
      })
  }, [])

  return (
    <div className="home-page">
      <div className="home-hero">
        <HeroSlider />
        <img src={logo} alt="PicUp" className="home-logo-img" />
        <div className="home-hero-card">
        <p className="home-subtitle">
          מאלפי תמונות – לאלבום מושלם. בלחיצת כפתור.
        </p>
        <p className="home-description">
          PicUp מזהה את החתן, הכלה והקרובים, ובוחרת אוטומטית את התמונות
          הטובות, החדות והמשמעותיות ביותר – מחולקות לפי קטגוריות, מוכנות לאלבום.
        </p>

        {!user ? (
          <div className="home-actions">
            <button className="home-btn home-btn-primary" onClick={() => navigate("/login")}>
              התחבר
            </button>
            <button className="home-btn home-btn-secondary" onClick={() => navigate("/register")}>
              הרשמה
            </button>
          </div>
        ) : (
          <div className="home-actions">
            <button className="home-btn home-btn-primary" onClick={() => navigate("/events")}>
              לאירועים שלי
            </button>
          </div>
        )}
        </div>
      </div>

      {/* איך זה עובד */}
      <AnimateOnScroll>
        <div className="home-section home-how">
          <h2>איך זה עובד?</h2>
          <p className="home-section-desc">שלושה שלבים פשוטים – והאלבום מוכן</p>
          <div className="home-steps">
            <div className="home-step step-appear">
              <div className="home-step-num">1</div>
              <div className="home-step-icon"><img src={addFile} alt="" /></div>
              <h3>בחר תיקייה</h3>
              <p>תן ל-PicUp את תיקיית התמונות מהחתונה. היא יודעת להסתדר גם עם אלפי תמונות.</p>
            </div>
            <div className="home-step-connector conn-appear"></div>
            <div className="home-step step-appear">
              <div className="home-step-num">2</div>
              <div className="home-step-icon"><img src={team} alt="" /></div>
              <h3>סמן את האנשים החשובים</h3>
              <p>PicUp מציגה את הפרצופים. אתה בוחר מי החתן, מי הכלה ומי הקרובים.</p>
            </div>
            <div className="home-step-connector conn-appear"></div>
            <div className="home-step step-appear">
              <div className="home-step-num">3</div>
              <div className="home-step-icon"><img src={shining} alt="" /></div>
              <h3>קבל אלבום מוכן</h3>
              <p>תיקייה מסודרת: חופה, חוץ, ריקודים, סעודה, מצווה טאנץ. כל תמונה נבחרה בקפידה.</p>
            </div>
          </div>
        </div>
      </AnimateOnScroll>

      {/* פיצ'רים */}
      <div className="home-section home-features">
        <h2>מה PicUp יודעת לעשות</h2>
        <p className="home-section-desc">טכנולוגיה חכמה שחוסכת שעות של עבודה ידנית</p>
        <div className="home-features-grid">
          <div className="home-feature-card">
            <div className="home-feature-icon"><img src={aiIcon} alt="" /></div>
            <h3>AI חכם</h3>
            <p>מזהה פרצופים, מחלק לקטגוריות, מדרג איכות – חדות, עיניים עצומות, שריפה ועוד.</p>
          </div>
          <div className="home-feature-card">
            <div className="home-feature-icon"><img src={family} alt="" /></div>
            <h3>מעדיף קרובים</h3>
            <p>תמונות של החתן, הכלה ובני המשפחה מקבלות עדיפות אוטומטית בבחירה.</p>
          </div>
          <div className="home-feature-card">
            <div className="home-feature-icon"><img src={folder} alt="" /></div>
            <h3>אלבום מסודר</h3>
            <p>תיקייה ראשית "אלבום" ובתוכה תתי-תיקיות לפי שלבי האירוע. הכול מאורגן לבד.</p>
          </div>
          <div className="home-feature-card">
            <div className="home-feature-icon"><img src={fast} alt="" /></div>
            <h3>מהיר להפליא</h3>
            <p>מה שלקח שעות – קורה בדקות. בלי להתעכב על כל תמונה בנפרד.</p>
          </div>
          <div className="home-feature-card">
            <div className="home-feature-icon"><img src={save} alt="" /></div>
            <h3>האירוע נשמר</h3>
            <p>חוזרים לצפות בתמונות שנבחרו מתי שרוצים. כל אירוע נגיש בלחיצה.</p>
          </div>
          <div className="home-feature-card">
            <div className="home-feature-icon"><img src={control} alt="" /></div>
            <h3>שליטה מלאה</h3>
            <p>אתה קובע כמה תמונות מכל קטגוריה. חופה 20? ריקודים 70? הכול בשליטתך.</p>
          </div>
        </div>
      </div>

      {/* למי זה מתאים */}
      <div className="home-section home-audience">
        <h2>למי PicUp מתאימה?</h2>
        <div className="home-audience-grid">
          <div className="home-audience-card">
            <div className="home-audience-icon"><img src={camera} alt="" /></div>
            <h3> צלמים</h3>
            <p>מקבלים תיקייה ענקית? PicUp עושה סינון ראשוני חכם, חוסכת ימי עבודה.</p>
          </div>
          <div className="home-audience-card">
            <div className="home-audience-icon"><img src={family} alt="" /></div>
            <h3> משפחות</h3>
            <p>קיבלתם 2,000 תמונות? תנו ל-PicUp לבחור את ה-200 הטובות, מסודרות לפי קטגוריות.</p>
          </div>
        </div>
      </div>

      {/* PIC_UP במספרים */}
      <div className="home-section home-stats">
        <h2>PicUp במספרים</h2>
        <div className="home-stats-grid">
          <div className="home-stat-card">
            <div className="home-stat-number"><CountUp to={stats.users} /></div>
            <div className="home-stat-label">משתמשים רשומים</div>
          </div>
          <div className="home-stat-card">
            <div className="home-stat-number"><CountUp to={stats.albums} /></div>
            <div className="home-stat-label">אלבומים שנוצרו</div>
          </div>
          <div className="home-stat-card">
            <div className="home-stat-number"><CountUp to={stats.photos} /></div>
            <div className="home-stat-label">תמונות עובדו</div>
          </div>
        </div>
      </div>

      {/* CTA סופי */}
      <div className="home-section home-cta">
        <h2>מוכנים לאלבום החלומות?</h2>
        <p>אלפי תמונות הופכות לאלבום מושלם. תוך דקות.</p>
        {!user ? (
          <button className="home-btn home-btn-primary" onClick={() => navigate("/register")}>
            התחל עכשיו – חינם
          </button>
        ) : (
          <button className="home-btn home-btn-primary" onClick={() => navigate("/events")}>
            לאירועים שלי
          </button>
        )}
      </div>
    </div>
  )
}