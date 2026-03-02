namespace CommunityLedger.Models
{
    public class EmployeeCompensationDto
    {
        public long? PayFrequencyLookupId { get; set; }
        public decimal? MonthlyRate { get; set; }
        public decimal? DailyRate { get; set; }
        public decimal? HourlyRate { get; set; }
        public decimal? AllowancesTotal { get; set; }
        public string? BankName { get; set; }
        public string? BankAccountNo { get; set; }
    }
}
