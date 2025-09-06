FROM openjdk:21-jdk-slim

WORKDIR /app

COPY target/flow-request-backend-*.jar app.jar

EXPOSE 8085

ENTRYPOINT ["java", "-jar", "app.jar"]
