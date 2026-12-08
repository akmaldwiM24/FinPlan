import { useTranslation } from 'react-i18next'

import { useState } from 'react'

import {
    Sparkles,
    Utensils,
    Fuel,
    Bus,
    Wifi,
    CreditCard,
    House,
    Zap,
    Gamepad2,
    CircleParking,
    Check,
    Plus,
    ChevronDown,
} from 'lucide-react'

import type { LucideIcon } from 'lucide-react'

import {
    motion,
    AnimatePresence,
} from 'motion/react'

import { useFinanceStore } from '../../../stores/useFinanceStore'

import type {
    ExpenseTemplate,
} from '../../../types/finance'

interface TemplateOption extends ExpenseTemplate {
    icon: LucideIcon
}

const templates: TemplateOption[] = [
    {
        name: 'Food & Drinks',
        category: 'Food',
        icon: Utensils,
        frequency: 'daily',
        daysPerWeek: 7,
        daysPerMonth: 30,
    },
    {
        name: 'Fuel',
        category: 'Transport',
        icon: Fuel,
        frequency: 'weekly',
        daysPerWeek: 5,
        daysPerMonth: 22,
    },
    {
        name: 'Transportation',
        category: 'Transport',
        icon: Bus,
        frequency: 'daily',
        daysPerWeek: 5,
        daysPerMonth: 22,
    },
    {
        name: 'Internet',
        category: 'Utilities',
        icon: Wifi,
        frequency: 'monthly',
        daysPerWeek: 7,
        daysPerMonth: 30,
    },
    {
        name: 'Subscriptions',
        category: 'Utilities',
        icon: CreditCard,
        frequency: 'monthly',
        daysPerWeek: 7,
        daysPerMonth: 30,
    },
    {
        name: 'Rent',
        category: 'Housing',
        icon: House,
        frequency: 'monthly',
        daysPerWeek: 7,
        daysPerMonth: 30,
    },
    {
        name: 'Electricity',
        category: 'Utilities',
        icon: Zap,
        frequency: 'monthly',
        daysPerWeek: 7,
        daysPerMonth: 30,
    },
    {
        name: 'Entertainment',
        icon: Gamepad2,
        frequency: 'monthly',
        daysPerWeek: 7,
        daysPerMonth: 30,
    },
    {
        name: 'Parking',
        category: 'Transport',
        icon: CircleParking,
        frequency: 'daily',
        daysPerWeek: 5,
        daysPerMonth: 22,
    },
]

export default function QuickExpenseTemplates() {
  const { t } = useTranslation()

    const expenses = useFinanceStore(
        (state) => state.expenses
    )

    const addExpenseTemplates = useFinanceStore(
        (state) => state.addExpenseTemplates
    )

    const [isOpen, setIsOpen] = useState(false)

    const [selected, setSelected] =
        useState<string[]>([])

    const existingNames = new Set(
        expenses.map((expense) =>
            expense.name.trim().toLowerCase()
        )
    )

    const selectedTemplates = templates.filter(
        (template) =>
            selected.includes(template.name) &&
            !existingNames.has(
                template.name.toLowerCase()
            )
    )

    // Select or deselect template
    const toggleTemplate = (name: string) => {
        setSelected((previous) =>
            previous.includes(name)
                ? previous.filter((item) => item !== name)
                : [...previous, name]
        )
    }

    // Add selected expenses
    const handleAddTemplates = () => {
        if (selectedTemplates.length === 0) return

        addExpenseTemplates(
            selectedTemplates.map((template) => ({
                name: template.name,
                frequency: template.frequency,
                category: template.category,
                daysPerWeek: template.daysPerWeek,
                daysPerMonth: template.daysPerMonth,
            }))
        )

        setSelected([])
        setIsOpen(false)
    }

    return (
        <div className="mt-6 overflow-hidden rounded-2xl border border-ice bg-background">

            {/* Template Header */}
            <button
                type="button"
                aria-expanded={isOpen}
                onClick={() =>
                    setIsOpen((previous) => !previous)
                }
                className="flex w-full items-center gap-3 p-4 text-left"
            >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-ice text-secondary">
                    <Sparkles size={21} />
                </div>

                <div className="min-w-0 flex-1">

                    <h3 className="text-sm font-bold text-navy">
                        {t("Quick Expense Templates")}
                    </h3>

                    <p className="mt-1 text-xs text-muted">
                        {t("Add common expenses in seconds.")}
                    </p>

                </div>

                <motion.div
                    animate={{
                        rotate: isOpen ? 180 : 0,
                    }}
                    transition={{ duration: 0.2 }}
                    className="text-muted"
                >
                    <ChevronDown size={20} />
                </motion.div>

            </button>

            {/* Expandable Template List */}
            <AnimatePresence initial={false}>

                {isOpen && (
                    <motion.div
                        initial={{
                            height: 0,
                            opacity: 0,
                        }}
                        animate={{
                            height: 'auto',
                            opacity: 1,
                        }}
                        exit={{
                            height: 0,
                            opacity: 0,
                        }}
                        transition={{ duration: 0.25 }}
                        className="overflow-hidden"
                    >

                        <div className="border-t border-ice p-4">

                            <p className="text-xs leading-relaxed text-muted">
                                {t("Select the expenses that are part of your regular monthly budget. You can customize their amounts and frequencies after adding them.")}
                            </p>

                            {/* Template Grid */}
                            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">

                                {templates.map((template) => {
                                    const Icon = template.icon

                                    const isAdded =
                                        existingNames.has(
                                            template.name.toLowerCase()
                                        )

                                    const isSelected =
                                        selected.includes(template.name)

                                    return (
                                        <motion.button
                                            key={template.name}
                                            type="button"
                                            disabled={isAdded}
                                            aria-pressed={
                                                isSelected && !isAdded
                                            }
                                            whileTap={{ scale: 0.97 }}
                                            onClick={() =>
                                                toggleTemplate(template.name)
                                            }
                                            className={`relative flex min-w-0 flex-col items-center rounded-xl border px-2 py-4 text-center transition-colors ${isAdded
                                                    ? 'cursor-not-allowed border-ice bg-surface opacity-50'
                                                    : isSelected
                                                        ? 'border-accent bg-ice'
                                                        : 'border-ice bg-surface hover:border-accent'
                                                }`}
                                        >

                                            {/* Selection Indicator */}
                                            <div className={`absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full border ${isSelected || isAdded
                                                    ? 'border-accent bg-accent text-white'
                                                    : 'border-light-blue'
                                                }`}>

                                                {(isSelected || isAdded) && (
                                                    <Check size={13} />
                                                )}

                                            </div>

                                            {/* Icon */}
                                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-ice text-secondary">
                                                <Icon size={23} />
                                            </div>

                                            {/* Expense Name */}
                                            <p className="mt-3 text-xs font-bold text-navy">
                                                {t(template.name)}
                                            </p>

                                            {/* Frequency */}
                                            <p className="mt-1 text-xs capitalize text-muted">
                                                {isAdded
                                                    ? t("Already added")
                                                    : t(template.frequency)}
                                            </p>

                                        </motion.button>
                                    )
                                })}

                            </div>

                            {/* Selection Summary */}
                            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">

                                <p className="text-xs text-muted">
                                    {selectedTemplates.length} {' '}{t("selected")}
                                </p>

                                <button
                                    type="button"
                                    onClick={() => setSelected([])}
                                    className="text-xs font-semibold text-secondary"
                                >
                                    {t("Clear selection")}
                                </button>

                            </div>

                            {/* Add Button */}
                            <motion.button
                                type="button"
                                whileTap={{ scale: 0.98 }}
                                onClick={handleAddTemplates}
                                disabled={
                                    selectedTemplates.length === 0
                                }
                                className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                <Plus size={18} />

                                {t("Add")}{' '} {selectedTemplates.length}
                                {' '}{t("selected expenses")}

                            </motion.button>

                            <p className="mt-3 text-center text-xs text-muted">
                                {t("All expense amounts start at Rp0. Enter your own estimated costs.")}
                            </p>

                        </div>

                    </motion.div>
                )}

            </AnimatePresence>

        </div>
    )
}
