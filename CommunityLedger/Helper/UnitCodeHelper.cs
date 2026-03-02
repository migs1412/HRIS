namespace CommunityLedger.Helper
{
    public static class UnitCodeHelper
    {
        public static (string unitCode, string displayName) BuildVillage(string blockNo, string lotNo)
        {
            var b = blockNo.Trim();
            var l = lotNo.Trim();
            return ($"BLK{b}-LOT{l}", $"Blk {b} Lot {l}");
        }

        public static (string unitCode, string displayName) BuildCondo(string floorNo, string roomNo)
        {
            var f = floorNo.Trim();
            var r = roomNo.Trim();
            return ($"FL{f}-RM{r}", $"{f}F Room {r}");
        }
    }
}
