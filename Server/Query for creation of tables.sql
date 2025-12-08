CREATE TABLE Users (
    UserId UNIQUEIDENTIFIER DEFAULT NEWID() PRIMARY KEY,
    UserName NVARCHAR(50) UNIQUE NOT NULL,
    Password NVARCHAR(50) NOT NULL,
    RoleId UNIQUEIDENTIFIER FOREIGN KEY REFERENCES Roles(RoleId),
    Email NVARCHAR(255) UNIQUE NOT NULL,
    FirstName NVARCHAR(50),
    LastName NVARCHAR(50),
    CreationDate DATETIME DEFAULT GETDATE(),
    IsActive BIT DEFAULT 1
);

CREATE TABLE Roles (
    RoleId UNIQUEIDENTIFIER DEFAULT NEWID() PRIMARY KEY,
    RoleName NVARCHAR(50) UNIQUE NOT NULL,
    Description NVARCHAR(255)
);

CREATE TABLE Quizzes (
    QuizId UNIQUEIDENTIFIER DEFAULT NEWID() PRIMARY KEY,
    QuizName NVARCHAR(255) UNIQUE NOT NULL,
    TotalQuestions INT NOT NULL,
    CreatedBy UNIQUEIDENTIFIER FOREIGN KEY REFERENCES Users(UserId),
    CreationDate DATETIME DEFAULT GETDATE(),
    IsActive BIT DEFAULT 1,
    QuizDescription NVARCHAR(500)
);

CREATE TABLE Questions (
    QuestionId UNIQUEIDENTIFIER DEFAULT NEWID() PRIMARY KEY,
    QuizId UNIQUEIDENTIFIER FOREIGN KEY REFERENCES Quizzes(QuizId),
    QuestionText NVARCHAR(1000) NOT NULL,
    CorrectAnswer NVARCHAR(500) NOT NULL,
    Points INT DEFAULT 1,
    DifficultyLevel NVARCHAR(50)
);

CREATE TABLE Options (
    OptionId UNIQUEIDENTIFIER DEFAULT NEWID() PRIMARY KEY,
    QuestionId UNIQUEIDENTIFIER FOREIGN KEY REFERENCES Questions(QuestionId),
    OptionText NVARCHAR(500) NOT NULL,
    IsCorrect BIT NOT NULL,
    OptionOrder INT
);

CREATE TABLE UserQuizzes (
    UserQuizId UNIQUEIDENTIFIER DEFAULT NEWID() PRIMARY KEY,
    UserId UNIQUEIDENTIFIER FOREIGN KEY REFERENCES Users(UserId),
    QuizId UNIQUEIDENTIFIER FOREIGN KEY REFERENCES Quizzes(QuizId),
    Score INT,
    TimeTaken INT,
    IsTaken BIT DEFAULT 0
);

CREATE TABLE UserAnswers (
    UserAnswerId UNIQUEIDENTIFIER DEFAULT NEWID() PRIMARY KEY,
    UserQuizId UNIQUEIDENTIFIER FOREIGN KEY REFERENCES UserQuizzes(UserQuizId),
    QuestionId UNIQUEIDENTIFIER FOREIGN KEY REFERENCES Questions(QuestionId),
    AnswerGiven NVARCHAR(500),
    IsCorrect BIT
);



INSERT INTO Roles (RoleName, Description)
VALUES ('Admin', 'Teachers'),
       ('User', 'Students'),
       ('Guest', 'Guest role'),
       ('Super Admin', 'Whole Administration'),
       ('Moderator', 'Moderator role'),
       ('Parent', 'Parent'),
       ('Author', 'Author role');