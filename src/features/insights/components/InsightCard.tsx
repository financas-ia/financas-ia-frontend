import { useState } from "react";
import { ArrowLeftRight, ChevronDown, FileText, Lightbulb, TriangleAlert } from "lucide-react";
import Card from "@/components/ui/Card";
import ReplyText from "@/features/chatbot/components/ReplyText";
import MonthFigures from "@/features/insights/components/MonthFigures";
import type { Insight } from "@/features/insights/services/insight.service";
import { splitSections, type SectionKind } from "@/features/insights/utils/insightSections";
import { formatMonthYear } from "@/features/insights/utils/insightText";

const SECTION_STYLES: Record<SectionKind, { Icon: typeof FileText; tone: string }> = {
    summary: { Icon: FileText, tone: "bg-(--color-primary)/15 text-(--color-primary)" },
    attention: { Icon: TriangleAlert, tone: "bg-(--color-warning)/15 text-(--color-warning-text)" },
    comparison: { Icon: ArrowLeftRight, tone: "bg-(--color-primary)/15 text-(--color-primary)" },
    tips: { Icon: Lightbulb, tone: "bg-(--color-success)/15 text-(--color-success-text)" },
};

export default function InsightCard({ item, defaultOpen }: { item: Insight; defaultOpen: boolean }) {
    const [isOpen, setIsOpen] = useState(defaultOpen);
    const contentId = `insight-${item.id}`;

    return (
        <Card className="flex flex-col gap-4">
            <h2>
                <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={contentId}
                    onClick={() => setIsOpen(!isOpen)}
                    className="flex w-full items-center justify-between gap-3 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--color-primary)"
                >
                    <span className="text-lg font-medium text-(--color-dark) first-letter:uppercase">
                        {formatMonthYear(item.monthYear)}
                    </span>
                    <ChevronDown
                        className={`w-5 h-5 shrink-0 text-(--color-muted) transition-transform ${isOpen ? "rotate-180" : ""}`}
                        aria-hidden="true"
                    />
                </button>
            </h2>
            {isOpen && (
                <div id={contentId} className="animate-rise flex flex-col gap-5">
                    <MonthFigures monthYear={item.monthYear} />
                    {splitSections(item.insight).map((section, index) => {
                        const { Icon, tone } = SECTION_STYLES[section.kind];
                        return (
                            <section key={index} className="flex gap-3">
                                <span aria-hidden="true" className={`hidden h-8 w-8 shrink-0 items-center justify-center rounded-(--radius-md) sm:flex ${tone}`}>
                                    <Icon className="w-4 h-4" />
                                </span>
                                <div className="flex min-w-0 flex-1 flex-col gap-1">
                                    {section.title && <h3 className="font-semibold text-(--color-dark) sm:leading-8">{section.title}</h3>}
                                    <div className="text-[0.9375rem] text-(--color-dark)">
                                        <ReplyText content={section.body} />
                                    </div>
                                </div>
                            </section>
                        );
                    })}
                </div>
            )}
        </Card>
    );
}
