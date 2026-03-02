namespace CommunityLedger.Models
{
    public class EmployeeSalaryHistoryDto
    {
        public long Id { get; set; }
        public DateTime EffectiveDate { get; set; }
        public decimal? MonthlyRate { get; set; }
        public string? Reason { get; set; }
    }
}
