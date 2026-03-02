using CommunityLedger.DB;
using CommunityLedger.DB.Entities;
using CommunityLedger.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace CommunityLedger.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/employees")]
    public class EmployeeMasterlistController : Controller
    {
        private readonly ApplicationDbContext db;
        public EmployeeMasterlistController(ApplicationDbContext db) => this.db = db;
        private long? GetUserId()
        {
            var userIdStr = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (string.IsNullOrWhiteSpace(userIdStr)) return null;
            return long.TryParse(userIdStr, out var id) ? id : null;
        }

        private static string NormalizeSearch(string? s) => (s ?? "").Trim();

        private static string FullName(string f, string? m, string l, string? sfx)
        {
            var mid = string.IsNullOrWhiteSpace(m) ? "" : $" {m}";
            var suf = string.IsNullOrWhiteSpace(sfx) ? "" : $" {sfx}";
            return $"{f}{mid} {l}{suf}".Trim();
        }
        [HttpGet]
        public async Task<ActionResult<PagedResult<EmployeeDto>>> GetEmployees(
           [FromQuery] int page = 1,
           [FromQuery] int pageSize = 10,
           [FromQuery] string? search = null,
           [FromQuery] long? departmentId = null,
           [FromQuery] long? positionId = null,
           [FromQuery] bool? isActive = null)
        {
            if (page <= 0) page = 1;
            if (pageSize <= 0) pageSize = 10;
            if (pageSize > 100) pageSize = 100;

            search = NormalizeSearch(search);

            // base
            var q = db.Employees
                .AsNoTracking()
                .Where(e => !e.IsDeleted);

            if (isActive != null)
                q = q.Where(e => e.IsActive == isActive.Value);

            if (departmentId != null)
                q = q.Where(e => e.DepartmentLookupId == departmentId);

            if (positionId != null)
                q = q.Where(e => e.JobPositionLookupId == positionId);

            if (!string.IsNullOrWhiteSpace(search))
            {
                q = q.Where(e =>
                    e.EmployeeNo.Contains(search) ||
                    e.FirstName.Contains(search) ||
                    e.LastName.Contains(search) ||
                    (e.MiddleName != null && e.MiddleName.Contains(search)) ||
                    (e.Email != null && e.Email.Contains(search)) ||
                    (e.MobileNo != null && e.MobileNo.Contains(search))
                );
            }

            var totalCount = await q.CountAsync();

            var itemsQuery =
                from e in q
                join c in db.Lookups on e.CompanyLookupId equals c.Id into cj
                from c in cj.DefaultIfEmpty()
                join o in db.Lookups on e.OfficeLookupId equals o.Id into oj
                from o in oj.DefaultIfEmpty()
                join d in db.Lookups on e.DepartmentLookupId equals d.Id into dj
                from d in dj.DefaultIfEmpty()
                join dv in db.Lookups on e.DivisionLookupId equals dv.Id into dvj
                from dv in dvj.DefaultIfEmpty()
                join p in db.Lookups on e.JobPositionLookupId equals p.Id into pj
                from p in pj.DefaultIfEmpty()
                join et in db.Lookups on e.EmploymentTypeLookupId equals et.Id into etj
                from et in etj.DefaultIfEmpty()
                join es in db.Lookups on e.EmployeeStatusLookupId equals es.Id into esj
                from es in esj.DefaultIfEmpty()
                orderby e.LastName, e.FirstName
                select new EmployeeDto
                {
                    Id = e.Id,
                    UserId = e.UserId,

                    EmployeeNo = e.EmployeeNo,
                    FirstName = e.FirstName,
                    MiddleName = e.MiddleName,
                    LastName = e.LastName,
                    Suffix = e.Suffix,
                    Email = e.Email,
                    MobileNo = e.MobileNo,

                    CompanyLookupId = e.CompanyLookupId,
                    OfficeLookupId = e.OfficeLookupId,
                    DepartmentLookupId = e.DepartmentLookupId,
                    DivisionLookupId = e.DivisionLookupId,
                    JobPositionLookupId = e.JobPositionLookupId,
                    EmploymentTypeLookupId = e.EmploymentTypeLookupId,
                    EmployeeStatusLookupId = e.EmployeeStatusLookupId,

                    HireDate = e.HireDate == null ? null : DateTime.SpecifyKind(e.HireDate.Value, DateTimeKind.Local),
                    RegularizationDate = e.RegularizationDate == null ? null : DateTime.SpecifyKind(e.RegularizationDate.Value, DateTimeKind.Local),
                    SeparationDate = e.SeparationDate == null ? null : DateTime.SpecifyKind(e.SeparationDate.Value, DateTimeKind.Local),

                    IsActive = e.IsActive,

                    CompanyName = c != null ? c.Name : null,
                    OfficeName = o != null ? o.Name : null,
                    DepartmentName = d != null ? d.Name : null,
                    DivisionName = dv != null ? dv.Name : null,
                    JobPositionName = p != null ? p.Name : null,
                    EmploymentTypeName = et != null ? et.Name : null,
                    EmployeeStatusName = es != null ? es.Name : null
                };

            var items = await itemsQuery
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .ToListAsync();

            return Ok(new PagedResult<EmployeeDto>
            {
                Items = items,
                Page = page,
                PageSize = pageSize,
                TotalCount = totalCount
            });
        }

        // ---------------------------
        // GET: single
        // ---------------------------
        [HttpGet("{id:long}")]
        public async Task<ActionResult<EmployeeDto>> GetEmployee(long id)
        {
            var e = await db.Employees
                .AsNoTracking()
                .Where(x => x.Id == id && !x.IsDeleted)
                .FirstOrDefaultAsync();

            if (e == null) return NotFound("Employee not found.");

            return Ok(new EmployeeDto
            {
                Id = e.Id,
                UserId = e.UserId,
                EmployeeNo = e.EmployeeNo,
                FirstName = e.FirstName,
                MiddleName = e.MiddleName,
                LastName = e.LastName,
                Suffix = e.Suffix,
                Email = e.Email,
                MobileNo = e.MobileNo,

                CompanyLookupId = e.CompanyLookupId,
                OfficeLookupId = e.OfficeLookupId,
                DepartmentLookupId = e.DepartmentLookupId,
                DivisionLookupId = e.DivisionLookupId,
                JobPositionLookupId = e.JobPositionLookupId,
                EmploymentTypeLookupId = e.EmploymentTypeLookupId,
                EmployeeStatusLookupId = e.EmployeeStatusLookupId,

                HireDate = e.HireDate,
                RegularizationDate = e.RegularizationDate,
                SeparationDate = e.SeparationDate,

                IsActive = e.IsActive
            });
        }

        // ---------------------------
        // POST: create
        // ---------------------------
        [HttpPost]
        public async Task<IActionResult> Create([FromBody] EmployeeDto dto)
        {
            if (dto == null) return BadRequest("Payload is required.");
            dto.EmployeeNo = NormalizeSearch(dto.EmployeeNo);
            dto.FirstName = NormalizeSearch(dto.FirstName);
            dto.LastName = NormalizeSearch(dto.LastName);

            if (string.IsNullOrWhiteSpace(dto.EmployeeNo))
                return BadRequest("EmployeeNo is required.");
            if (string.IsNullOrWhiteSpace(dto.FirstName))
                return BadRequest("FirstName is required.");
            if (string.IsNullOrWhiteSpace(dto.LastName))
                return BadRequest("LastName is required.");

            var exists = await db.Employees
                .AnyAsync(x => !x.IsDeleted && x.EmployeeNo == dto.EmployeeNo);
            if (exists) return Conflict("EmployeeNo already exists.");

            var userId = GetUserId();

            var entity = new Employee
            {
                UserId = dto.UserId,

                EmployeeNo = dto.EmployeeNo,
                FirstName = dto.FirstName,
                MiddleName = string.IsNullOrWhiteSpace(dto.MiddleName) ? null : dto.MiddleName.Trim(),
                LastName = dto.LastName,
                Suffix = string.IsNullOrWhiteSpace(dto.Suffix) ? null : dto.Suffix.Trim(),

                Email = string.IsNullOrWhiteSpace(dto.Email) ? null : dto.Email.Trim(),
                MobileNo = string.IsNullOrWhiteSpace(dto.MobileNo) ? null : dto.MobileNo.Trim(),

                CompanyLookupId = dto.CompanyLookupId,
                OfficeLookupId = dto.OfficeLookupId,
                DepartmentLookupId = dto.DepartmentLookupId,
                DivisionLookupId = dto.DivisionLookupId,
                JobPositionLookupId = dto.JobPositionLookupId,
                EmploymentTypeLookupId = dto.EmploymentTypeLookupId,
                EmployeeStatusLookupId = dto.EmployeeStatusLookupId,

                HireDate = dto.HireDate?.Date,
                RegularizationDate = dto.RegularizationDate?.Date,
                SeparationDate = dto.SeparationDate?.Date,

                IsActive = dto.IsActive,
                IsDeleted = false,
                CreatedBy = userId,
                CreatedDate = DateTime.Now
            };

            db.Employees.Add(entity);
            await db.SaveChangesAsync();

            return Ok(new { entity.Id });
        }

        // ---------------------------
        // PUT: update
        // ---------------------------
        [HttpPut("{id:long}")]
        public async Task<IActionResult> Update(long id, [FromBody] EmployeeDto dto)
        {
            if (dto == null) return BadRequest("Payload is required.");

            var entity = await db.Employees.FirstOrDefaultAsync(x => x.Id == id && !x.IsDeleted);
            if (entity == null) return NotFound("Employee not found.");

            dto.EmployeeNo = NormalizeSearch(dto.EmployeeNo);
            dto.FirstName = NormalizeSearch(dto.FirstName);
            dto.LastName = NormalizeSearch(dto.LastName);

            if (string.IsNullOrWhiteSpace(dto.EmployeeNo))
                return BadRequest("EmployeeNo is required.");
            if (string.IsNullOrWhiteSpace(dto.FirstName))
                return BadRequest("FirstName is required.");
            if (string.IsNullOrWhiteSpace(dto.LastName))
                return BadRequest("LastName is required.");

            var duplicate = await db.Employees.AnyAsync(x =>
                x.Id != id &&
                !x.IsDeleted &&
                x.EmployeeNo == dto.EmployeeNo);
            if (duplicate) return Conflict("EmployeeNo already exists.");

            var userId = GetUserId();

            entity.UserId = dto.UserId;

            entity.EmployeeNo = dto.EmployeeNo;
            entity.FirstName = dto.FirstName;
            entity.MiddleName = string.IsNullOrWhiteSpace(dto.MiddleName) ? null : dto.MiddleName.Trim();
            entity.LastName = dto.LastName;
            entity.Suffix = string.IsNullOrWhiteSpace(dto.Suffix) ? null : dto.Suffix.Trim();

            entity.Email = string.IsNullOrWhiteSpace(dto.Email) ? null : dto.Email.Trim();
            entity.MobileNo = string.IsNullOrWhiteSpace(dto.MobileNo) ? null : dto.MobileNo.Trim();

            entity.CompanyLookupId = dto.CompanyLookupId;
            entity.OfficeLookupId = dto.OfficeLookupId;
            entity.DepartmentLookupId = dto.DepartmentLookupId;
            entity.DivisionLookupId = dto.DivisionLookupId;
            entity.JobPositionLookupId = dto.JobPositionLookupId;
            entity.EmploymentTypeLookupId = dto.EmploymentTypeLookupId;
            entity.EmployeeStatusLookupId = dto.EmployeeStatusLookupId;

            entity.HireDate = dto.HireDate?.Date;
            entity.RegularizationDate = dto.RegularizationDate?.Date;
            entity.SeparationDate = dto.SeparationDate?.Date;

            entity.IsActive = dto.IsActive;
            entity.UpdatedBy = userId;
            entity.UpdatedDate = DateTime.Now;

            await db.SaveChangesAsync();
            return Ok(new { entity.Id });
        }

        // ---------------------------
        // DELETE: soft delete
        // ---------------------------
        [HttpDelete("{id:long}")]
        public async Task<IActionResult> Delete(long id)
        {
            var entity = await db.Employees.FirstOrDefaultAsync(x => x.Id == id && !x.IsDeleted);
            if (entity == null) return NotFound("Employee not found.");

            var userId = GetUserId();

            entity.IsDeleted = true;
            entity.IsActive = false;
            entity.UpdatedBy = userId;
            entity.UpdatedDate = DateTime.Now;

            await db.SaveChangesAsync();
            return Ok(new { success = true });
        }
        [HttpGet("{employeeId:long}/basic-info")]
        public async Task<IActionResult> GetBasicInfo(long employeeId)
        {
            var entity = await db.EmployeeBasicInfos
                .AsNoTracking()
                .FirstOrDefaultAsync(x => x.EmployeeId == employeeId && !x.IsDeleted);

            if (entity == null) return Ok(new EmployeeBasicInfoDto());

            return Ok(new EmployeeBasicInfoDto
            {
                BirthDate = entity.BirthDate,
                GenderLookupId = entity.GenderLookupId,
                CivilStatusLookupId = entity.CivilStatusLookupId,
                NationalityLookupId = entity.NationalityLookupId,
                AddressLine1 = entity.AddressLine1,
                AddressLine2 = entity.AddressLine2,
                City = entity.City,
                Province = entity.Province,
                ZipCode = entity.ZipCode,
                EmergencyContactName = entity.EmergencyContactName,
                EmergencyContactNo = entity.EmergencyContactNo,
                EmergencyContactRelationshipLookupId = entity.EmergencyContactRelationshipLookupId,
                PhotoUrl = entity.PhotoUrl
            });
        }

        [HttpPut("{employeeId:long}/basic-info")]
        public async Task<IActionResult> SaveBasicInfo(long employeeId, [FromBody] EmployeeBasicInfoDto dto)
        {
            var userId = GetUserId();

            var entity = await db.EmployeeBasicInfos
                .FirstOrDefaultAsync(x => x.EmployeeId == employeeId);

            if (entity == null)
            {
                entity = new EmployeeBasicInfo
                {
                    EmployeeId = employeeId,
                    CreatedBy = userId,
                    CreatedDate = DateTime.Now,
                    IsActive = true,
                    IsDeleted = false
                };
                db.EmployeeBasicInfos.Add(entity);
            }
            else
            {
                entity.UpdatedBy = userId;
                entity.UpdatedDate = DateTime.Now;
            }

            entity.BirthDate = dto.BirthDate?.Date;
            entity.GenderLookupId = dto.GenderLookupId;
            entity.CivilStatusLookupId = dto.CivilStatusLookupId;
            entity.NationalityLookupId = dto.NationalityLookupId;
            entity.AddressLine1 = dto.AddressLine1?.Trim();
            entity.AddressLine2 = dto.AddressLine2?.Trim();
            entity.City = dto.City?.Trim();
            entity.Province = dto.Province?.Trim();
            entity.ZipCode = dto.ZipCode?.Trim();
            entity.EmergencyContactName = dto.EmergencyContactName?.Trim();
            entity.EmergencyContactNo = dto.EmergencyContactNo?.Trim();
            entity.EmergencyContactRelationshipLookupId = dto.EmergencyContactRelationshipLookupId;
            entity.PhotoUrl = dto.PhotoUrl;

            await db.SaveChangesAsync();
            return Ok(new { success = true });
        }
        [HttpGet("{employeeId:long}/government-info")]
        public async Task<IActionResult> GetGovernmentInfo(long employeeId)
        {
            var entity = await db.EmployeeGovernmentInfos
                .AsNoTracking()
                .FirstOrDefaultAsync(x => x.EmployeeId == employeeId && !x.IsDeleted);

            if (entity == null) return Ok(new EmployeeGovernmentInfoDto());

            return Ok(new EmployeeGovernmentInfoDto
            {
                SSSNo = entity.SSSNo,
                PhilHealthNo = entity.PhilHealthNo,
                PagIbigNo = entity.PagIbigNo,
                TIN = entity.TIN,
                RdoCode = entity.RdoCode,
                TaxStatusLookupId = entity.TaxStatusLookupId
            });
        }

        [HttpPut("{employeeId:long}/government-info")]
        public async Task<IActionResult> SaveGovernmentInfo(long employeeId, [FromBody] EmployeeGovernmentInfoDto dto)
        {
            var userId = GetUserId();

            var entity = await db.EmployeeGovernmentInfos
                .FirstOrDefaultAsync(x => x.EmployeeId == employeeId);

            if (entity == null)
            {
                entity = new EmployeeGovernmentInfo
                {
                    EmployeeId = employeeId,
                    CreatedBy = userId,
                    CreatedDate = DateTime.Now,
                    IsActive = true,
                    IsDeleted = false
                };
                db.EmployeeGovernmentInfos.Add(entity);
            }
            else
            {
                entity.UpdatedBy = userId;
                entity.UpdatedDate = DateTime.Now;
            }

            entity.SSSNo = dto.SSSNo?.Trim();
            entity.PhilHealthNo = dto.PhilHealthNo?.Trim();
            entity.PagIbigNo = dto.PagIbigNo?.Trim();
            entity.TIN = dto.TIN?.Trim();
            entity.RdoCode = dto.RdoCode?.Trim();
            entity.TaxStatusLookupId = dto.TaxStatusLookupId;

            await db.SaveChangesAsync();
            return Ok(new { success = true });
        }
        [HttpGet("{employeeId:long}/compensation")]
        public async Task<IActionResult> GetCompensation(long employeeId)
        {
            var entity = await db.EmployeeCompensations
                .AsNoTracking()
                .FirstOrDefaultAsync(x => x.EmployeeId == employeeId && !x.IsDeleted);

            if (entity == null) return Ok(new EmployeeCompensationDto());

            return Ok(new EmployeeCompensationDto
            {
                PayFrequencyLookupId = entity.PayFrequencyLookupId,
                MonthlyRate = entity.MonthlyRate,
                DailyRate = entity.DailyRate,
                HourlyRate = entity.HourlyRate,
                AllowancesTotal = entity.AllowancesTotal,
                BankName = entity.BankName,
                BankAccountNo = entity.BankAccountNo
            });
        }

        [HttpPut("{employeeId:long}/compensation")]
        public async Task<IActionResult> SaveCompensation(long employeeId, [FromBody] EmployeeCompensationDto dto)
        {
            var userId = GetUserId();

            var entity = await db.EmployeeCompensations
                .FirstOrDefaultAsync(x => x.EmployeeId == employeeId);

            if (entity == null)
            {
                entity = new EmployeeCompensation
                {
                    EmployeeId = employeeId,
                    CreatedBy = userId,
                    CreatedDate = DateTime.Now,
                    IsActive = true,
                    IsDeleted = false
                };
                db.EmployeeCompensations.Add(entity);
            }
            else
            {
                entity.UpdatedBy = userId;
                entity.UpdatedDate = DateTime.Now;
            }

            entity.PayFrequencyLookupId = dto.PayFrequencyLookupId;
            entity.MonthlyRate = dto.MonthlyRate;
            entity.DailyRate = dto.DailyRate;
            entity.HourlyRate = dto.HourlyRate;
            entity.AllowancesTotal = dto.AllowancesTotal;
            entity.BankName = dto.BankName?.Trim();
            entity.BankAccountNo = dto.BankAccountNo?.Trim();

            await db.SaveChangesAsync();
            return Ok(new { success = true });
        }
        [HttpGet("{employeeId:long}/salary-history")]
        public async Task<IActionResult> GetSalaryHistory(long employeeId)
        {
            var items = await db.EmployeeSalaryHistories
                .Where(x => x.EmployeeId == employeeId && !x.IsDeleted)
                .OrderByDescending(x => x.EffectiveDate)
                .Select(x => new EmployeeSalaryHistoryDto
                {
                    Id = x.Id,
                    EffectiveDate = x.EffectiveDate,
                    MonthlyRate = x.MonthlyRate,
                    Reason = x.Reason
                })
                .ToListAsync();

            return Ok(items);
        }

        [HttpPost("{employeeId:long}/salary-history")]
        public async Task<IActionResult> AddSalaryHistory(long employeeId, [FromBody] EmployeeSalaryHistoryDto dto)
        {
            var userId = GetUserId();

            var entity = new EmployeeSalaryHistory
            {
                EmployeeId = employeeId,
                EffectiveDate = dto.EffectiveDate.Date,
                MonthlyRate = dto.MonthlyRate,
                Reason = dto.Reason?.Trim(),
                CreatedBy = userId,
                CreatedDate = DateTime.Now,
                IsActive = true,
                IsDeleted = false
            };

            db.EmployeeSalaryHistories.Add(entity);
            await db.SaveChangesAsync();

            return Ok(new { entity.Id });
        }

        [HttpDelete("{employeeId:long}/salary-history/{id:long}")]
        public async Task<IActionResult> DeleteSalaryHistory(long employeeId, long id)
        {
            var entity = await db.EmployeeSalaryHistories
                .FirstOrDefaultAsync(x => x.Id == id && x.EmployeeId == employeeId && !x.IsDeleted);

            if (entity == null) return NotFound();

            entity.IsDeleted = true;
            entity.IsActive = false;
            entity.UpdatedDate = DateTime.Now;
            entity.UpdatedBy = GetUserId();

            await db.SaveChangesAsync();
            return Ok(new { success = true });
        }
        [HttpGet("{employeeId:long}/documents")]
        public async Task<IActionResult> GetDocuments(long employeeId)
        {
            var items = await db.EmployeeDocuments
                .Where(x => x.EmployeeId == employeeId && !x.IsDeleted)
                .Select(x => new EmployeeDocumentDto
                {
                    Id = x.Id,
                    DocumentTypeId = x.DocumentTypeId,
                    FileName = x.FileName,
                    FileUrl = x.FileUrl,
                    IssuedDate = x.IssuedDate,
                    ExpiryDate = x.ExpiryDate,
                    StatusLookupId = x.StatusLookupId,
                    Remarks = x.Remarks
                })
                .ToListAsync();

            return Ok(items);
        }

        [HttpPost("{employeeId:long}/documents")]
        public async Task<IActionResult> AddDocument(long employeeId, [FromBody] EmployeeDocumentDto dto)
        {
            var userId = GetUserId();

            var entity = new EmployeeDocument
            {
                EmployeeId = employeeId,
                DocumentTypeId = dto.DocumentTypeId,
                FileName = dto.FileName,
                FileUrl = dto.FileUrl,
                IssuedDate = dto.IssuedDate?.Date,
                ExpiryDate = dto.ExpiryDate?.Date,
                StatusLookupId = dto.StatusLookupId,
                Remarks = dto.Remarks,
                CreatedBy = userId,
                CreatedDate = DateTime.Now,
                IsActive = true,
                IsDeleted = false
            };

            db.EmployeeDocuments.Add(entity);
            await db.SaveChangesAsync();

            return Ok(new { entity.Id });
        }

        [HttpDelete("{employeeId:long}/documents/{id:long}")]
        public async Task<IActionResult> DeleteDocument(long employeeId, long id)
        {
            var entity = await db.EmployeeDocuments
                .FirstOrDefaultAsync(x => x.Id == id && x.EmployeeId == employeeId && !x.IsDeleted);

            if (entity == null) return NotFound();

            entity.IsDeleted = true;
            entity.IsActive = false;
            entity.UpdatedBy = GetUserId();
            entity.UpdatedDate = DateTime.Now;

            await db.SaveChangesAsync();
            return Ok(new { success = true });
        }
    }
}

