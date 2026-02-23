export const getInsightScoreShape = (insightScore: string) => {
  switch (insightScore) {
    case "Low":
      return "bg-green-500 rounded-full";
    case "Medium":
      return "bg-yellow-500 [clip-path:polygon(50%_0%,100%_50%,50%_100%,0%_50%)]";
    case "High":
      return "bg-red-500 [clip-path:polygon(30%_0%,70%_0%,100%_30%,100%_70%,70%_100%,30%_100%,0%_70%,0%_30%)]";
    case "Pending":
      return "bg-gray-400 rounded-full";
    default:
      return "bg-gray-400 rounded-full";
  }
};
