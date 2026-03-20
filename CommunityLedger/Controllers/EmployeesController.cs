using CommunityLedger.DB;
using CommunityLedger.DB.Entities;
using CommunityLedger.Enums;
using CommunityLedger.Models;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace CommunityLedger.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class EmployeesController : Controller
    {
        private readonly ApplicationDbContext context;
        private readonly UserManager<Users> userManager;

        public EmployeesController(ApplicationDbContext context, UserManager<Users> userManager)
        {
            this.context = context;
            this.userManager = userManager;
        }

        // =========================
        // GET PAGED
        // =========================
        [HttpGet]
        public async Task<ActionResult<PagedResult<EmployeeDto>>> GetEmployees(
            [FromQuery] int page = 1,
            [FromQuery] int pageSize = 10,
            [FromQuery] string? search = null)
        {
            page = page <= 0 ? 1 : page;
            pageSize = pageSize <= 0 ? 10 : pageSize;

            var query =
                from ei in context.EmployeeInformation.AsNoTracking()
                join d in context.Departments on ei.DepartmentId equals d.Id into dept
                from d in dept.DefaultIfEmpty()
                join g in context.Lookups on ei.GenderId equals g.Id into gender
                from g in gender.DefaultIfEmpty()
                join p in context.Position on ei.PositionId equals p.Id into pos
                from p in pos.DefaultIfEmpty()
                where !ei.IsDeleted
                select new
                {
                    Employee = ei,
                    DepartmentName = d != null ? d.DepartmentCode : null,
                    Department = d,
                    GenderName = g != null ? g.Name : null,
                    PositionName = p != null ? p.PositionName : null,
                    Position = p
                };

            if (!string.IsNullOrWhiteSpace(search))
            {
                var searchTerm = search.Trim();
                query = query.Where(x =>
                    x.Employee.FirstName.Contains(searchTerm) ||
                    x.Employee.LastName.Contains(searchTerm) ||
                    (x.Employee.FirstName + " " + x.Employee.LastName).Contains(searchTerm) ||
                    x.Employee.EmployeeNumber.Contains(searchTerm) ||
                    x.Employee.EmailAddress.Contains(searchTerm) ||
                    x.Employee.PhoneNumber.Contains(searchTerm) ||
                    (x.Department != null && (
                        x.Department.DepartmentCode.Contains(searchTerm) ||
                        x.Department.DepartmentName.Contains(searchTerm))) ||
                    (x.Position != null && (
                        x.Position.PositionCode.Contains(searchTerm) ||
                        x.Position.PositionName.Contains(searchTerm)))
                );
            }

            var totalCount = await query.CountAsync();

            var items = await query
                .OrderBy(x => x.Employee.LastName)
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .Select(x => new EmployeeDto
                {
                    Id = x.Employee.Id,
                    EmployeeNumber = x.Employee.EmployeeNumber,
                    FirstName = x.Employee.FirstName,
                    MiddleName = x.Employee.MiddleName,
                    LastName = x.Employee.LastName,
                    FullName = x.Employee.FirstName + " " + x.Employee.LastName,
                    EmailAddress = x.Employee.EmailAddress,
                    PhoneNumber = x.Employee.PhoneNumber,
                    DepartmentId = x.Employee.DepartmentId,
                    DepartmentName = x.DepartmentName,
                    PositionId = x.Employee.PositionId,
                    Address = x.Employee.Address,
                    PositionName = x.PositionName,
                    MaritalStatus = x.Employee.MaritalStatus,
                    EmergencyContact = x.Employee.EmergencyContact,
                    EmergencyContactNo = x.Employee.EmergencyContactNo,
                    ProfilePicture = x.Employee.ProfilePicture,
                    GenderId = x.Employee.GenderId,
                    GenderName = x.GenderName,
                    BirthDate = x.Employee.BirthDate,
                    IsActive = x.Employee.IsActive
                })
                .ToListAsync();

            return Ok(new PagedResult<EmployeeDto>
            {
                Items = items,
                Page = page,
                PageSize = pageSize,
                TotalCount = totalCount,
                TotalPages = (int)Math.Ceiling((double)totalCount / pageSize)
            });
        }

        // =========================
        // GET BY ID
        // =========================
        [HttpGet("{id}")]
        public async Task<ActionResult<EmployeeDto>> GetEmployee(long id)
        {
            var employee = await GetEmployeeById(id);
            if (employee == null)
                return NotFound(new { message = "Employee not found." });

            return Ok(employee);
        }

        // Helper method to get employee by ID
        private async Task<EmployeeDto?> GetEmployeeById(long id)
        {
            return await (
                from ei in context.EmployeeInformation.AsNoTracking()
                join d in context.Departments on ei.DepartmentId equals d.Id into dept
                from d in dept.DefaultIfEmpty()
                join p in context.Position on ei.PositionId equals p.Id into pos
                from p in pos.DefaultIfEmpty()
                join g in context.Lookups on ei.GenderId equals g.Id into gender
                from g in gender.DefaultIfEmpty()
                where ei.Id == id && !ei.IsDeleted
                select new EmployeeDto
                {
                    Id = ei.Id,
                    EmployeeNumber = ei.EmployeeNumber,
                    FirstName = ei.FirstName,
                    MiddleName = ei.MiddleName,
                    LastName = ei.LastName,
                    FullName = ei.FirstName + " " + ei.LastName,
                    EmailAddress = ei.EmailAddress,
                    PhoneNumber = ei.PhoneNumber,
                    DepartmentId = ei.DepartmentId,
                    Address = ei.Address,
                    EmergencyContact = ei.EmergencyContact,
                    EmergencyContactNo = ei.EmergencyContactNo,
                    MaritalStatus = ei.MaritalStatus,
                    DepartmentName = d != null ? d.DepartmentName : null,
                    PositionId = ei.PositionId,
                    PositionName = p != null ? p.PositionName : null,
                    GenderId = ei.GenderId,
                    ProfilePicture = ei.ProfilePicture,
                    GenderName = g != null ? g.Name : null,
                    BirthDate = ei.BirthDate,
                    IsActive = ei.IsActive
                }
            ).FirstOrDefaultAsync();
        }

        // =========================
        // SAVE - FIXED to return EmployeeDto
        // =========================
        [HttpPost("save")]
        public async Task<IActionResult> Save([FromBody] SaveEmployeeDto dto)
        {
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            long employeeId;

            if (dto.Id == null)
            {
                // Create new employee and user
                if (string.IsNullOrWhiteSpace(dto.FirstName) || string.IsNullOrWhiteSpace(dto.LastName))
                    return BadRequest(new { message = "First name and last name are required." });

                var baseUsername = dto.FirstName.Substring(0, 1).ToLower() + dto.LastName.ToLower();
                var username = baseUsername;
                var counter = 1;

                while (await userManager.FindByNameAsync(username) != null)
                {
                    username = baseUsername + counter;
                    counter++;
                }

                var defaultPassword = "Welcome123!";

                var user = new Users
                {
                    UserName = username,
                    Email = dto.EmailAddress,
                    PhoneNumber = dto.PhoneNumber,
                    IsActive = true,
                    CreatedDate = DateTime.UtcNow
                };

                var result = await userManager.CreateAsync(user, defaultPassword);

                if (!result.Succeeded)
                    return BadRequest(result.Errors);

                var employee = new EmployeeInformation
                {
                    UserId = user.Id,
                    EmployeeNumber = dto.EmployeeNumber,
                    FirstName = dto.FirstName,
                    MiddleName = dto.MiddleName,
                    LastName = dto.LastName,
                    EmailAddress = dto.EmailAddress,
                    PhoneNumber = dto.PhoneNumber,
                    DepartmentId = dto.DepartmentId,
                    PositionId = dto.PositionId,
                    GenderId = dto.GenderId,
                    BirthDate = dto.BirthDate,
                    Address = dto.Address,
                    EmergencyContact = dto.EmergencyContact,
                    EmergencyContactNo = dto.EmergencyContactNo,
                    MaritalStatus = dto.MaritalStatus,
                    ProfilePicture = dto.ProfilePicture,
                    IsActive = dto.IsActive,
                    IsDeleted = false,
                    CreatedDate = DateTime.UtcNow,
                    CreatedBy = userId != null ? Convert.ToInt64(userId) : null
                };

                context.EmployeeInformation.Add(employee);
                await context.SaveChangesAsync();
                employeeId = employee.Id;
            }
            else
            {
                // Update existing employee
                var employee = await context.EmployeeInformation
                    .FirstOrDefaultAsync(x => x.Id == dto.Id && !x.IsDeleted);

                if (employee == null)
                    return NotFound(new { message = "Employee not found." });

                employee.EmployeeNumber = dto.EmployeeNumber;
                employee.FirstName = dto.FirstName;
                employee.MiddleName = dto.MiddleName;
                employee.LastName = dto.LastName;
                employee.EmailAddress = dto.EmailAddress;
                employee.PhoneNumber = dto.PhoneNumber;
                employee.DepartmentId = dto.DepartmentId;
                employee.PositionId = dto.PositionId;
                employee.MaritalStatus = dto.MaritalStatus;
                employee.EmergencyContact = dto.EmergencyContact;
                employee.EmergencyContactNo = dto.EmergencyContactNo;
                employee.GenderId = dto.GenderId;
                employee.BirthDate = dto.BirthDate;
                employee.Address = dto.Address;
                employee.ProfilePicture = dto.ProfilePicture;
                employee.IsActive = dto.IsActive;
                employee.UpdatedDate = DateTime.UtcNow;
                employee.UpdatedBy = userId != null ? Convert.ToInt64(userId) : null;

                await context.SaveChangesAsync();
                employeeId = employee.Id;
            }

            // Return the full employee data
            var savedEmployee = await GetEmployeeById(employeeId);
            return Ok(savedEmployee);
        }

        // =========================
        // DELETE
        // =========================
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteEmployee(long id)
        {
            var employee = await context.EmployeeInformation
                .FirstOrDefaultAsync(x => x.Id == id && !x.IsDeleted);

            if (employee == null)
                return NotFound(new { message = "Employee not found." });

            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            employee.IsDeleted = true;
            employee.UpdatedDate = DateTime.UtcNow;
            employee.UpdatedBy = userId != null ? Convert.ToInt64(userId) : null;

            await context.SaveChangesAsync();

            return Ok(new { message = "Employee deleted successfully." });
        }

        // =========================
        // DROPDOWNS
        // =========================
        [HttpGet("dropdowns")]
        public async Task<ActionResult<EmployeeDropdownDto>> GetDropdowns()
        {
            var departments = await context.Departments
                .AsNoTracking()
                .Where(x => !x.IsDeleted && x.IsActive)
                .OrderBy(x => x.DepartmentName)
                .Select(x => new DropdownItemDto
                {
                    Id = x.Id,
                    Name = x.DepartmentName
                })
                .ToListAsync();

            var positions = await context.Position
                .AsNoTracking()
                .Where(x => !x.IsDeleted && x.IsActive)
                .OrderBy(x => x.PositionName)
                .Select(x => new DropdownItemDto
                {
                    Id = x.Id,
                    Name = x.PositionName
                })
                .ToListAsync();

            var genders = await context.Lookups
                .AsNoTracking()
                .Where(x => x.LookupType.Name == "Gender")
                .OrderBy(x => x.Name)
                .Select(x => new DropdownItemDto
                {
                    Id = x.Id,
                    Name = x.Name
                })
                .ToListAsync();

            var maritalStatuses = await context.Lookups
                .AsNoTracking()
                .Where(x => x.LookupType.Name == "Marital Status")
                .OrderBy(x => x.Name)
                .Select(x => new DropdownItemDto
                {
                    Id = x.Id,
                    Name = x.Name
                })
                .ToListAsync();

            return Ok(new EmployeeDropdownDto
            {
                Departments = departments,
                Positions = positions,
                Genders = genders,
                MaritalStatuses = maritalStatuses
            });
        }

        // =========================
        // UPLOAD PHOTO
        // =========================
        [HttpPost("upload-photo")]
        [Consumes("multipart/form-data")]
        public async Task<IActionResult> UploadPhoto([FromForm] UploadPhotoRequest request)
        {
            var file = request.File;

            if (file == null || file.Length == 0)
                return BadRequest(new { message = "No file uploaded." });

            var uploadsFolder = Path.Combine(
                Directory.GetCurrentDirectory(),
                "wwwroot/uploads/employees"
            );

            if (!Directory.Exists(uploadsFolder))
                Directory.CreateDirectory(uploadsFolder);

            var fileName = Guid.NewGuid() + Path.GetExtension(file.FileName);
            var filePath = Path.Combine(uploadsFolder, fileName);

            using var stream = new FileStream(filePath, FileMode.Create);
            await file.CopyToAsync(stream);

            var relativePath = $"/uploads/employees/{fileName}";

            return Ok(new { path = relativePath });
        }

        // =========================
        // EMPLOYMENT DETAILS - FIXED DTO
        // =========================
        [HttpGet("employment-details/{employeeId}")]
        public async Task<IActionResult> GetEmploymentDetails(long employeeId)
        {
            var data = await context.EmployeeDetails
                .Where(x => x.EmployeeInformationId == employeeId)
                .Select(x => new EmploymentDetailsDto  // Use the correct DTO
                {
                    EmployeeInformationId = x.EmployeeInformationId,
                    EmploymentStatus = x.EmploymentStatus,
                    UserType = x.UserType,
                    HireDate = x.HireDate.ToString(),
                    RegularizationDate = x.RegularizationDate.ToString(),
                    EmployeeRemarks = x.EmployeeRemarks
                })
                .FirstOrDefaultAsync();

            // Return empty object if not found, not null
            if (data == null)
            {
                return Ok(new EmploymentDetailsDto
                {
                    EmployeeInformationId = employeeId,
                    EmploymentStatus = 0,
                    UserType = 0,
                    HireDate = null,
                    RegularizationDate = null,
                    EmployeeRemarks = null
                });
            }

            return Ok(data);
        }

        [HttpPost("save-employment-details")]
        public async Task<IActionResult> SaveEmploymentDetails([FromBody] EmploymentDetailsDto dto)  // Use the correct DTO
        {
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            await SaveEmployeeDetails(dto, userId != null ? Convert.ToInt64(userId) : null);
            return Ok(new { message = "Saved successfully" });
        }

        private async Task SaveEmployeeDetails(EmploymentDetailsDto dto, long? userId)
        {
            var entity = await context.EmployeeDetails
                .FirstOrDefaultAsync(x => x.EmployeeInformationId == dto.EmployeeInformationId);

            if (entity == null)
            {
                entity = new EmployeeDetails
                {
                    EmployeeInformationId = dto.EmployeeInformationId,
                    CreatedBy = userId,
                    CreatedDate = DateTime.UtcNow
                };

                context.EmployeeDetails.Add(entity);
            }
            else
            {
                entity.UpdatedBy = userId;
                entity.UpdatedDate = DateTime.UtcNow;
            }

            entity.EmploymentStatus = dto.EmploymentStatus;
            entity.UserType = dto.UserType;
            entity.HireDate = Convert.ToDateTime(dto.HireDate);
            entity.RegularizationDate = Convert.ToDateTime(dto.RegularizationDate);
            entity.EmployeeRemarks = dto.EmployeeRemarks;

            await context.SaveChangesAsync();
        }

        // =========================
        // LOOKUPS
        // =========================
        [HttpGet("employment-details/lookups")]
        public async Task<IActionResult> GetLookups([FromQuery] string type)
        {
            if (string.IsNullOrWhiteSpace(type))
                return BadRequest(new { message = "Lookup type is required." });

            var data = await context.Lookups
                .Where(x => x.LookupType.Name == type)
                .Select(x => new DropdownItemDto
                {
                    Id = x.Id,
                    Name = x.Name
                })
                .ToListAsync();

            return Ok(data);
        }

        // =========================
        // ROLES
        // =========================
        [HttpGet("employment-details/roles")]
        public async Task<IActionResult> GetRoles()
        {
            var roles = await context.Roles
                .Where(x => !x.IsDeleted)
                .Select(x => new DropdownItemDto
                {
                    Id = x.Id,
                    Name = x.Name
                })
                .ToListAsync();

            return Ok(roles);
        }
        [HttpGet("departments/{departmentId}/supervisor")]
        public async Task<IActionResult> GetDepartmentSupervisor(long departmentId)
        {



            var department = await context.Departments.Where(x => x.Id == departmentId).FirstOrDefaultAsync();

            var departmentHead = await context.EmployeeInformation.Where(x => x.Id == department.HeadEmployeeId).FirstOrDefaultAsync();

            if (departmentHead == null)
                return NotFound(new { message = "Department not found." });

            var supervisorName = departmentHead != null
                ? $"{departmentHead.FirstName} {departmentHead.LastName}"
                : "No supervisor assigned";

            return Ok(new { supervisorName });
        }
        [HttpGet("{employeeId}/schedules")]
        public async Task<ActionResult<IEnumerable<EmployeeSchedule>>> GetEmployeeSchedules(long employeeId)
        {
            var schedules = await context.EmployeeSchedule
                .Where(s => s.EmployeeInformationId == employeeId)
                .OrderBy(s => s.DayOfWeek)
                .ToListAsync();

            if (!schedules.Any())
                return NotFound($"No schedules found for employee with ID {employeeId}");

            return Ok(schedules);
        }

        /// <summary>
        /// Get schedule for a specific employee and day of week
        /// </summary>
        [HttpGet("{employeeId}/schedules/{dayOfWeek}")]
        public async Task<ActionResult<EmployeeSchedule>> GetEmployeeScheduleByDay(long employeeId, int dayOfWeek)
        {
            var schedule = await context.EmployeeSchedule
                .FirstOrDefaultAsync(s => s.EmployeeInformationId == employeeId && s.DayOfWeek == dayOfWeek);

            if (schedule == null)
                return NotFound($"No schedule found for employee {employeeId} on day {dayOfWeek}");

            return Ok(schedule);
        }

        /// <summary>
        /// Create or update employee schedule for a specific day
        /// </summary>
        [HttpPost("{employeeId}/schedules")]
        public async Task<ActionResult<EmployeeSchedule>> CreateOrUpdateSchedule(long employeeId, [FromBody] EmployeeScheduleDto scheduleDto)
        {
            // Check if employee exists
            var employee = await context.EmployeeInformation.FindAsync(employeeId);
            if (employee == null)
                return NotFound($"Employee with ID {employeeId} not found");

            // Validate schedule times
            if (!scheduleDto.IsRestDay)
            {
                if (scheduleDto.ShiftFrom >= scheduleDto.ShiftTo)
                    return BadRequest("Shift start time must be before shift end time");

                if (scheduleDto.BreakStart.HasValue && scheduleDto.BreakEnd.HasValue)
                {
                    if (scheduleDto.BreakStart >= scheduleDto.BreakEnd)
                        return BadRequest("Break start time must be before break end time");

                    if (scheduleDto.BreakStart < scheduleDto.ShiftFrom || scheduleDto.BreakEnd > scheduleDto.ShiftTo)
                        return BadRequest("Break time must be within shift hours");
                }
            }

            // Check if schedule already exists for this employee and day
            var existingSchedule = await context.EmployeeSchedule
                .FirstOrDefaultAsync(s => s.EmployeeInformationId == employeeId && s.DayOfWeek == scheduleDto.DayOfWeek);

            if (existingSchedule != null)
            {
                // Update existing schedule
                existingSchedule.TotalHoursPerDay = scheduleDto.TotalHoursPerDay;
                existingSchedule.ShiftFrom = scheduleDto.ShiftFrom;
                existingSchedule.ShiftTo = scheduleDto.ShiftTo;
                existingSchedule.BreakStart = scheduleDto.BreakStart;
                existingSchedule.BreakEnd = scheduleDto.BreakEnd;
                existingSchedule.IsRestDay = scheduleDto.IsRestDay;

                await context.SaveChangesAsync();
                return Ok(existingSchedule);
            }
            else
            {
                // Create new schedule
                var newSchedule = new EmployeeSchedule
                {
                    EmployeeInformationId = employeeId,
                    TotalHoursPerDay = scheduleDto.TotalHoursPerDay,
                    DayOfWeek = scheduleDto.DayOfWeek,
                    ShiftFrom = scheduleDto.ShiftFrom,
                    ShiftTo = scheduleDto.ShiftTo,
                    BreakStart = scheduleDto.BreakStart,
                    BreakEnd = scheduleDto.BreakEnd,
                    IsRestDay = scheduleDto.IsRestDay
                };

                context.EmployeeSchedule.Add(newSchedule);
                await context.SaveChangesAsync();

                return CreatedAtAction(nameof(GetEmployeeScheduleByDay),
                    new { employeeId = employeeId, dayOfWeek = scheduleDto.DayOfWeek }, newSchedule);
            }
        }

        /// <summary>
        /// Bulk create/update schedules for an employee (all days of week)
        /// </summary>
        [HttpPost("{employeeId}/schedules/bulk")]
        public async Task<ActionResult> BulkUpdateSchedules(long employeeId, [FromBody] List<EmployeeScheduleDto> schedulesDto)
        {
            // Check if employee exists
            var employee = await context.EmployeeInformation.FindAsync(employeeId);
            if (employee == null)
                return NotFound($"Employee with ID {employeeId} not found");

            // Validate day uniqueness
            var duplicateDays = schedulesDto.GroupBy(s => s.DayOfWeek)
                .Where(g => g.Count() > 1)
                .Select(g => g.Key)
                .ToList();

            if (duplicateDays.Any())
                return BadRequest($"Duplicate days found: {string.Join(", ", duplicateDays)}");

            // Validate each schedule
            foreach (var scheduleDto in schedulesDto)
            {
                if (!scheduleDto.IsRestDay)
                {
                    if (scheduleDto.ShiftFrom >= scheduleDto.ShiftTo)
                        return BadRequest($"Shift start must be before shift end for day {scheduleDto.DayOfWeek}");

                    if (scheduleDto.BreakStart.HasValue && scheduleDto.BreakEnd.HasValue)
                    {
                        if (scheduleDto.BreakStart >= scheduleDto.BreakEnd)
                            return BadRequest($"Break start must be before break end for day {scheduleDto.DayOfWeek}");

                        if (scheduleDto.BreakStart < scheduleDto.ShiftFrom || scheduleDto.BreakEnd > scheduleDto.ShiftTo)
                            return BadRequest($"Break time must be within shift hours for day {scheduleDto.DayOfWeek}");
                    }
                }
            }

            // Get existing schedules
            var existingSchedules = await context.EmployeeSchedule
                .Where(s => s.EmployeeInformationId == employeeId)
                .ToListAsync();

            // Process each schedule
            foreach (var scheduleDto in schedulesDto)
            {
                var existing = existingSchedules.FirstOrDefault(s => s.DayOfWeek == scheduleDto.DayOfWeek);

                if (existing != null)
                {
                    // Update existing
                    existing.TotalHoursPerDay = scheduleDto.TotalHoursPerDay;
                    existing.ShiftFrom = scheduleDto.ShiftFrom;
                    existing.ShiftTo = scheduleDto.ShiftTo;
                    existing.BreakStart = scheduleDto.BreakStart;
                    existing.BreakEnd = scheduleDto.BreakEnd;
                    existing.IsRestDay = scheduleDto.IsRestDay;
                }
                else
                {
                    // Create new
                    context.EmployeeSchedule.Add(new EmployeeSchedule
                    {
                        EmployeeInformationId = employeeId,
                        TotalHoursPerDay = scheduleDto.TotalHoursPerDay,
                        DayOfWeek = scheduleDto.DayOfWeek,
                        ShiftFrom = scheduleDto.ShiftFrom,
                        ShiftTo = scheduleDto.ShiftTo,
                        BreakStart = scheduleDto.BreakStart,
                        BreakEnd = scheduleDto.BreakEnd,
                        IsRestDay = scheduleDto.IsRestDay
                    });
                }
            }

            await context.SaveChangesAsync();
            return Ok("Schedules updated successfully");
        }

        /// <summary>
        /// Update specific schedule for an employee
        /// </summary>
        [HttpPut("{employeeId}/schedules/{dayOfWeek}")]
        public async Task<IActionResult> UpdateSchedule(long employeeId, int dayOfWeek, [FromBody] EmployeeScheduleDto scheduleDto)
        {
            var schedule = await context.EmployeeSchedule
                .FirstOrDefaultAsync(s => s.EmployeeInformationId == employeeId && s.DayOfWeek == dayOfWeek);

            if (schedule == null)
                return NotFound($"Schedule not found for employee {employeeId} on day {dayOfWeek}");

            // Validate schedule times
            if (!scheduleDto.IsRestDay)
            {
                if (scheduleDto.ShiftFrom >= scheduleDto.ShiftTo)
                    return BadRequest("Shift start time must be before shift end time");

                if (scheduleDto.BreakStart.HasValue && scheduleDto.BreakEnd.HasValue)
                {
                    if (scheduleDto.BreakStart >= scheduleDto.BreakEnd)
                        return BadRequest("Break start time must be before break end time");

                    if (scheduleDto.BreakStart < scheduleDto.ShiftFrom || scheduleDto.BreakEnd > scheduleDto.ShiftTo)
                        return BadRequest("Break time must be within shift hours");
                }
            }

            schedule.TotalHoursPerDay = scheduleDto.TotalHoursPerDay;
            schedule.ShiftFrom = scheduleDto.ShiftFrom;
            schedule.ShiftTo = scheduleDto.ShiftTo;
            schedule.BreakStart = scheduleDto.BreakStart;
            schedule.BreakEnd = scheduleDto.BreakEnd;
            schedule.IsRestDay = scheduleDto.IsRestDay;

            await context.SaveChangesAsync();
            return Ok(schedule);
        }

        /// <summary>
        /// Delete schedule for a specific employee and day
        /// </summary>
        [HttpDelete("{employeeId}/schedules/{dayOfWeek}")]
        public async Task<IActionResult> DeleteSchedule(long employeeId, int dayOfWeek)
        {
            var schedule = await context.EmployeeSchedule
                .FirstOrDefaultAsync(s => s.EmployeeInformationId == employeeId && s.DayOfWeek == dayOfWeek);

            if (schedule == null)
                return NotFound($"Schedule not found for employee {employeeId} on day {dayOfWeek}");

            context.EmployeeSchedule.Remove(schedule);
            await context.SaveChangesAsync();

            return NoContent();
        }

        /// <summary>
        /// Delete all schedules for an employee
        /// </summary>
        [HttpDelete("{employeeId}/schedules")]
        public async Task<IActionResult> DeleteAllSchedules(long employeeId)
        {
            var schedules = await context.EmployeeSchedule
                .Where(s => s.EmployeeInformationId == employeeId)
                .ToListAsync();

            if (!schedules.Any())
                return NotFound($"No schedules found for employee {employeeId}");

            context.EmployeeSchedule.RemoveRange(schedules);
            await context.SaveChangesAsync();

            return NoContent();
        }

        /// <summary>
        /// Get weekly schedule for an employee (formatted)
        /// </summary>
        [HttpGet("{employeeId}/weekly-schedule")]
        public async Task<ActionResult<WeeklyScheduleResponse>> GetWeeklySchedule(long employeeId)
        {
            var employee = await context.EmployeeInformation.FindAsync(employeeId);
            if (employee == null)
                return NotFound($"Employee with ID {employeeId} not found");

            var schedules = await context.EmployeeSchedule
                .Where(s => s.EmployeeInformationId == employeeId)
                .ToDictionaryAsync(s => s.DayOfWeek, s => s);

            var weeklySchedule = new WeeklyScheduleResponse
            {
                EmployeeId = employeeId,
                EmployeeName = $"{employee.FirstName} {employee.LastName}", // Adjust property name as needed
                Schedules = new List<DayScheduleResponse>()
            };

            // Populate all days of the week
            for (int day = 0; day <= 6; day++)
            {
                if (schedules.TryGetValue(day, out var schedule))
                {
                    weeklySchedule.Schedules.Add(new DayScheduleResponse
                    {
                        DayOfWeek = day,
                        DayName = ((DayOfWeekEnum)day).ToString(),
                        IsRestDay = schedule.IsRestDay,
                        TotalHoursPerDay = schedule.TotalHoursPerDay,
                        ShiftFrom = schedule.ShiftFrom,
                        ShiftTo = schedule.ShiftTo,
                        BreakStart = schedule.BreakStart,
                        BreakEnd = schedule.BreakEnd
                    });
                }
                else
                {
                    weeklySchedule.Schedules.Add(new DayScheduleResponse
                    {
                        DayOfWeek = day,
                        DayName = ((DayOfWeekEnum)day).ToString(),
                        IsRestDay = true,
                        TotalHoursPerDay = 0,
                        ShiftFrom = null,
                        ShiftTo = null,
                        BreakStart = null,
                        BreakEnd = null
                    });
                }
            }

            return Ok(weeklySchedule);
        }
        [HttpGet("{employeeId}/government-information")]
        public async Task<ActionResult<EmployeeGovernmentInformationDto>> GetGovernmentInformation(long employeeId)
        {
            var govInfo = await context.EmployeeGovernmentInformation
                .FirstOrDefaultAsync(g => g.EmployeeInformationId == employeeId);

            if (govInfo == null)
            {
                return Ok(new EmployeeGovernmentInformationDto
                {
                    EmployeeInformationId = employeeId,
                    SSSNo = null,
                    TIN = null,
                    PhilHealthNo = null,
                    HDMFNo = null,
                    RDONo = null,
                    PRCLicenseNo = null,
                    PassportNo = null
                });
            }

            return Ok(MapToDto(govInfo));
        }

        /// <summary>
        /// Create or update government information for an employee
        /// </summary>
        [HttpPost("{employeeId}/government-information")]
        public async Task<ActionResult<EmployeeGovernmentInformationDto>> SaveGovernmentInformation(
            long employeeId,
            [FromBody] SaveEmployeeGovernmentInformationDto dto)
        {
            // Check if employee exists
            var employee = await context.EmployeeInformation.FindAsync(employeeId);
            if (employee == null)
            {
                return NotFound($"Employee with ID {employeeId} not found");
            }

            // Check if government information already exists
            var existingGovInfo = await context.EmployeeGovernmentInformation
                .FirstOrDefaultAsync(g => g.EmployeeInformationId == employeeId);

            if (existingGovInfo != null)
            {
                // Update existing record
                existingGovInfo.SSSNo = dto.SSSNo;
                existingGovInfo.TIN = dto.TIN;
                existingGovInfo.PhilHealthNo = dto.PhilHealthNo;
                existingGovInfo.HDMFNo = dto.HDMFNo;
                existingGovInfo.RDONo = dto.RDONo;
                existingGovInfo.PRCLicenseNo = dto.PRCLicenseNo;
                existingGovInfo.PassportNo = dto.PassportNo;
                existingGovInfo.UpdatedDate = DateTime.UtcNow;
                existingGovInfo.UpdatedBy = GetCurrentUserId(); // Implement this method to get current user ID

                await context.SaveChangesAsync();
                return Ok(MapToDto(existingGovInfo));
            }
            else
            {
                // Create new record
                var newGovInfo = new EmployeeGovernmentInformation
                {
                    EmployeeInformationId = employeeId,
                    SSSNo = dto.SSSNo,
                    TIN = dto.TIN,
                    PhilHealthNo = dto.PhilHealthNo,
                    HDMFNo = dto.HDMFNo,
                    RDONo = dto.RDONo,
                    PRCLicenseNo = dto.PRCLicenseNo,
                    PassportNo = dto.PassportNo,
                    CreatedDate = DateTime.UtcNow,
                    CreatedBy = GetCurrentUserId(),
                    UpdatedDate = null,
                    UpdatedBy = null
                };

                context.EmployeeGovernmentInformation.Add(newGovInfo);
                await context.SaveChangesAsync();

                return CreatedAtAction(nameof(GetGovernmentInformation),
                    new { employeeId = employeeId }, MapToDto(newGovInfo));
            }
        }

        /// <summary>
        /// Update specific fields of government information for an employee
        /// </summary>
        [HttpPatch("{employeeId}/government-information")]
        public async Task<ActionResult<EmployeeGovernmentInformationDto>> PatchGovernmentInformation(
            long employeeId,
            [FromBody] Dictionary<string, object> patchData)
        {
            var govInfo = await context.EmployeeGovernmentInformation
                .FirstOrDefaultAsync(g => g.EmployeeInformationId == employeeId);

            if (govInfo == null)
            {
                return NotFound($"Government information not found for employee ID {employeeId}");
            }

            // Apply patch updates
            foreach (var field in patchData)
            {
                switch (field.Key.ToLower())
                {
                    case "sssno":
                        govInfo.SSSNo = field.Value?.ToString();
                        break;
                    case "tin":
                        govInfo.TIN = field.Value?.ToString();
                        break;
                    case "philhealthno":
                        govInfo.PhilHealthNo = field.Value?.ToString();
                        break;
                    case "hdmfno":
                        govInfo.HDMFNo = field.Value?.ToString();
                        break;
                    case "rdono":
                        govInfo.RDONo = field.Value?.ToString();
                        break;
                    case "prclicenseno":
                        govInfo.PRCLicenseNo = field.Value?.ToString();
                        break;
                    case "passportno":
                        govInfo.PassportNo = field.Value?.ToString();
                        break;
                }
            }

            govInfo.UpdatedDate = DateTime.UtcNow;
            govInfo.UpdatedBy = GetCurrentUserId();

            await context.SaveChangesAsync();
            return Ok(MapToDto(govInfo));
        }

        /// <summary>
        /// Delete government information for an employee
        /// </summary>
        [HttpDelete("{employeeId}/government-information")]
        public async Task<IActionResult> DeleteGovernmentInformation(long employeeId)
        {
            var govInfo = await context.EmployeeGovernmentInformation
                .FirstOrDefaultAsync(g => g.EmployeeInformationId == employeeId);

            if (govInfo == null)
            {
                return NotFound($"Government information not found for employee ID {employeeId}");
            }

            context.EmployeeGovernmentInformation.Remove(govInfo);
            await context.SaveChangesAsync();

            return NoContent();
        }

        // ==================== HELPER METHODS ====================

        private long? GetCurrentUserId()
        {
            // Implement this based on your authentication system
            // For example, from JWT token or HttpContext.User
            // var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            // return userId != null ? long.Parse(userId) : null;

            // Temporary placeholder - replace with actual implementation
            return 1;
        }

        private EmployeeGovernmentInformationDto MapToDto(EmployeeGovernmentInformation entity)
        {
            return new EmployeeGovernmentInformationDto
            {
                Id = entity.Id,
                EmployeeInformationId = entity.EmployeeInformationId,
                SSSNo = entity.SSSNo,
                TIN = entity.TIN,
                PhilHealthNo = entity.PhilHealthNo,
                HDMFNo = entity.HDMFNo,
                RDONo = entity.RDONo,
                PRCLicenseNo = entity.PRCLicenseNo,
                PassportNo = entity.PassportNo,
                CreatedDate = entity.CreatedDate,
                UpdatedDate = entity.UpdatedDate,
                CreatedBy = entity.CreatedBy,
                UpdatedBy = entity.UpdatedBy
            };
        }

    }
}