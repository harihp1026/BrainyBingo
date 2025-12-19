using System;
using System.Collections.Generic;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata;

namespace OnlineQuiz.Models.Models
{
    public partial class BrainyBingoContext : DbContext
    {
        public BrainyBingoContext()
        {
        }

        public BrainyBingoContext(DbContextOptions<BrainyBingoContext> options)
            : base(options)
        {
        }

        public virtual DbSet<AttemptAnswer> AttemptAnswers { get; set; } = null!;
        public virtual DbSet<EmailLog> EmailLogs { get; set; } = null!;
        public virtual DbSet<Option> Options { get; set; } = null!;
        public virtual DbSet<Question> Questions { get; set; } = null!;
        public virtual DbSet<Quiz> Quizzes { get; set; } = null!;
        public virtual DbSet<QuizAttempt> QuizAttempts { get; set; } = null!;
        public virtual DbSet<Role> Roles { get; set; } = null!;
        public virtual DbSet<User> Users { get; set; } = null!;
        public virtual DbSet<UserVerification> UserVerifications { get; set; } = null!;

        protected override void OnConfiguring(DbContextOptionsBuilder optionsBuilder)
        {
            if (!optionsBuilder.IsConfigured)
            {
#warning To protect potentially sensitive information in your connection string, you should move it out of source code. You can avoid scaffolding the connection string by using the Name= syntax to read it from configuration - see https://go.microsoft.com/fwlink/?linkid=2131148. For more guidance on storing connection strings, see http://go.microsoft.com/fwlink/?LinkId=723263.
                optionsBuilder.UseSqlServer("Server=np:\\\\.\\pipe\\LOCALDB#595F4DC4\\tsql\\query;Database=BrainyBingo;Trusted_Connection=True;TrustServerCertificate=True");
            }
        }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            modelBuilder.Entity<AttemptAnswer>(entity =>
            {
                entity.HasKey(e => e.AnswerId)
                    .HasName("PK__AttemptA__D482500426EBADFD");

                entity.HasOne(d => d.Attempt)
                    .WithMany(p => p.AttemptAnswers)
                    .HasForeignKey(d => d.AttemptId)
                    .HasConstraintName("FK__AttemptAn__Attem__34C8D9D1");

                entity.HasOne(d => d.Question)
                    .WithMany(p => p.AttemptAnswers)
                    .HasForeignKey(d => d.QuestionId)
                    .HasConstraintName("FK__AttemptAn__Quest__35BCFE0A");

                entity.HasOne(d => d.SelectedOption)
                    .WithMany(p => p.AttemptAnswers)
                    .HasForeignKey(d => d.SelectedOptionId)
                    .HasConstraintName("FK__AttemptAn__Selec__36B12243");
            });

            modelBuilder.Entity<EmailLog>(entity =>
            {
                entity.Property(e => e.EmailId).HasMaxLength(255);

                entity.Property(e => e.SentAt)
                    .HasColumnType("datetime")
                    .HasDefaultValueSql("(getdate())");

                entity.Property(e => e.Subject).HasMaxLength(255);
            });

            modelBuilder.Entity<Option>(entity =>
            {
                entity.Property(e => e.OptionText).HasMaxLength(255);

                entity.HasOne(d => d.Question)
                    .WithMany(p => p.Options)
                    .HasForeignKey(d => d.QuestionId)
                    .HasConstraintName("FK__Options__Questio__2D27B809");
            });

            modelBuilder.Entity<Question>(entity =>
            {
                entity.Property(e => e.QuestionType).HasMaxLength(50);

                entity.HasOne(d => d.Quiz)
                    .WithMany(p => p.Questions)
                    .HasForeignKey(d => d.QuizId)
                    .HasConstraintName("FK__Questions__QuizI__2A4B4B5E");
            });

            modelBuilder.Entity<Quiz>(entity =>
            {
                entity.Property(e => e.CreatedDate)
                    .HasColumnType("datetime")
                    .HasDefaultValueSql("(getdate())");

                entity.Property(e => e.Title).HasMaxLength(255);

                entity.HasOne(d => d.CreatedByNavigation)
                    .WithMany(p => p.Quizzes)
                    .HasForeignKey(d => d.CreatedBy)
                    .HasConstraintName("FK__Quizzes__Created__267ABA7A");
            });

            modelBuilder.Entity<QuizAttempt>(entity =>
            {
                entity.HasKey(e => e.AttemptId)
                    .HasName("PK__QuizAtte__891A68E6CE2C6855");

                entity.Property(e => e.AttemptDate)
                    .HasColumnType("datetime")
                    .HasDefaultValueSql("(getdate())");

                entity.HasOne(d => d.Quiz)
                    .WithMany(p => p.QuizAttempts)
                    .HasForeignKey(d => d.QuizId)
                    .HasConstraintName("FK__QuizAttem__QuizI__300424B4");

                entity.HasOne(d => d.User)
                    .WithMany(p => p.QuizAttempts)
                    .HasForeignKey(d => d.UserId)
                    .HasConstraintName("FK__QuizAttem__UserI__30F848ED");
            });

            modelBuilder.Entity<Role>(entity =>
            {
                entity.Property(e => e.RoleId).HasColumnName("RoleID");

                entity.Property(e => e.CreatedDate)
                    .HasColumnType("smalldatetime")
                    .HasDefaultValueSql("(getdate())");

                entity.Property(e => e.IsActive)
                    .IsRequired()
                    .HasDefaultValueSql("((1))");

                entity.Property(e => e.ModifiedDate).HasColumnType("smalldatetime");

                entity.Property(e => e.Name).HasMaxLength(50);
            });

            modelBuilder.Entity<User>(entity =>
            {
                entity.Property(e => e.CreatedDate).HasColumnType("smalldatetime");

                entity.Property(e => e.Email).HasMaxLength(255);

                entity.Property(e => e.ModifiedDate).HasColumnType("smalldatetime");

                entity.Property(e => e.PasswordHash).HasMaxLength(255);

                entity.Property(e => e.RoleId).HasColumnName("RoleID");

                entity.Property(e => e.Username).HasMaxLength(100);

                entity.HasOne(d => d.Role)
                    .WithMany(p => p.Users)
                    .HasForeignKey(d => d.RoleId)
                    .HasConstraintName("FK_Users_Roles");
            });

            modelBuilder.Entity<UserVerification>(entity =>
            {
                entity.HasKey(e => e.VerificationId)
                    .HasName("PK__UserVeri__306D49079D2B56A4");

                entity.ToTable("UserVerification");

                entity.Property(e => e.Expiry).HasColumnType("smalldatetime");

                entity.Property(e => e.IsUsed).HasDefaultValueSql("((0))");

                entity.Property(e => e.OtpCode).HasMaxLength(100);

                entity.HasOne(d => d.User)
                    .WithMany(p => p.UserVerifications)
                    .HasForeignKey(d => d.UserId)
                    .HasConstraintName("FK__UserVerif__UserI__02FC7413");
            });

            OnModelCreatingPartial(modelBuilder);
        }

        partial void OnModelCreatingPartial(ModelBuilder modelBuilder);
    }
}
