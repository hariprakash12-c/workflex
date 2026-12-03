
import {
  Lightbulb,
  TrendingUp,
  AlertCircle,
  CheckCircle,
  Sparkles,
  Info,
} from "lucide-react";

function AiInsights({ insights = [], loading = false }) {
  if (loading) {
    return (
      <div className="ai-insights-loading">
        <Sparkles size={19} />
        Preparing your insights...
      </div>
    );
  }

  if (!Array.isArray(insights) || insights.length === 0) {
    return (
      <div className="ai-insights-empty">
        <Lightbulb size={28} />
        <h3>No insights available</h3>
        <p>
          Complete your profile and use WorkFlex tools to receive
          useful recommendations.
        </p>
      </div>
    );
  }

  const getInsightType = (type) => {
    const normalizedType = String(type || "").toLowerCase();

    if (
      normalizedType.includes("success") ||
      normalizedType.includes("positive")
    ) {
      return {
        icon: CheckCircle,
        label: "Positive",
        className: "success",
      };
    }

    if (
      normalizedType.includes("warning") ||
      normalizedType.includes("risk")
    ) {
      return {
        icon: AlertCircle,
        label: "Attention",
        className: "warning",
      };
    }

    if (
      normalizedType.includes("growth") ||
      normalizedType.includes("trend")
    ) {
      return {
        icon: TrendingUp,
        label: "Growth",
        className: "growth",
      };
    }

    if (
      normalizedType.includes("info") ||
      normalizedType.includes("information")
    ) {
      return {
        icon: Info,
        label: "Information",
        className: "info",
      };
    }

    return {
      icon: Lightbulb,
      label: "Suggestion",
      className: "suggestion",
    };
  };

  return (
    <section className="ai-insights">
      <h3>
        <Sparkles size={21} />
        WorkFlex Insights
      </h3>

      <p className="ai-insights-description">
        Helpful suggestions based on the available information.
      </p>

      <div className="ai-insights-list">
        {insights.map((insight, index) => {
          const item =
            typeof insight === "string"
              ? { title: insight, description: "" }
              : insight || {};

          const type = getInsightType(
            item.type || item.category
          );

          const InsightIcon = type.icon;

          return (
            <article
              className={`ai-insight-card ai-insight-${type.className}`}
              key={item._id || item.id || index}
            >
              <div className="ai-insight-icon">
                <InsightIcon size={21} />
              </div>

              <div className="ai-insight-content">
                <span className="ai-insight-type">
                  {type.label}
                </span>

                <h4>
                  {item.title ||
                    item.heading ||
                    item.name ||
                    "Recommendation"}
                </h4>

                <p>
                  {item.description ||
                    item.message ||
                    item.content ||
                    "Consider reviewing your WorkFlex profile to improve your opportunities."}
                </p>

                {item.action && (
                  <span className="ai-insight-action">
                    Suggested action: {item.action}
                  </span>
                )}
              </div>
            </article>
          );
        })}
      </div>

      <p className="ai-insights-note">
        These insights are generated from available WorkFlex information
        and rule-based recommendations.
      </p>
    </section>
  );
}

export default AiInsights;
