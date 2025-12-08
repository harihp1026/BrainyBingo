@echo off
echo Navigating to Server directory
cd Server

echo Restoring NuGet packages
dotnet restore

echo Building .NET project
dotnet build --configuration Release --output ./build

echo Navigating back to root directory
cd ..

echo Navigating to Client directory
cd Client

@REM echo set the npm to its origin registry
@REM npm config set registry http://registry.npmjs.org

echo Installing npm packages
npm config set registry http://registry.npmjs.org
npm install

echo Building Angular project
ng build --prod

echo Navigating back to root directory
cd ..

echo Copying .NET build output to Azure deployment directory
robocopy ./Server/build "%DEPLOYMENT_TARGET%" /MIR

echo Copying Angular build output to Azure deployment directory
robocopy ./Client/dist "%DEPLOYMENT_TARGET%/wwwroot" /MIR