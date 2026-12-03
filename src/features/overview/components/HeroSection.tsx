import { useTranslation } from 'react-i18next'

import { motion } from 'motion/react'
import { ArrowRight, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function HeroSection() {
  const { t } = useTranslation()

  return (
    <motion.section
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="relative isolate overflow-hidden rounded-3xl bg-linear-to-br from-navy via-primary to-secondary p-7 text-white md:p-10"
    >
      {/* Decorative Background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        <div className="absolute -right-24 -top-32 h-80 w-80 rounded-full bg-accent/30" />

        <div className="absolute -bottom-40 right-10 h-96 w-96 rounded-full bg-sky/20" />

        <div className="absolute -bottom-32 -right-20 h-80 w-80 rounded-full bg-sky/30" />
      </div>

      {/* Content */}
      <div className="relative max-w-xl">

        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5">
          <Sparkles size={15} className="text-light-blue" />

          <span className="text-xs font-medium text-light-blue">
            {t("Your Financial Workspace")}
          </span>
        </div>

        <h1 className="text-3xl font-extrabold tracking-tight md:text-5xl">
          {t("Plan your future.")}
        </h1>

        <p className="mt-4 max-w-lg text-sm leading-relaxed text-ice md:text-base">
          {t("Take control of your money, plan your spending, grow your savings, and turn your financial goals into reality.")}
        </p>

        <motion.div
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          className="mt-7 inline-block"
        >
          <Link
            to="/salary-planner"
            className="inline-flex items-center gap-3 rounded-xl bg-ice px-5 py-3 text-sm font-bold text-primary transition-colors hover:bg-light-blue"
          >
            {t("Create your plan")}
            <ArrowRight size={18} />
          </Link>
        </motion.div>

      </div>
    </motion.section>
  )
}
