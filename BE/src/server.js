import express from 'express';
import configViewEngine from './config/viewEngine';
import initWebRoutes from './routes/web';
require('dotenv').config();
import bodyParser from 'body-parser';
import initApiRoutes from './routes/api';
import configCors from './config/cors';
//import connection from './config/connectDB';

const app = express();
//config cors
configCors(app);


//config view engine 
configViewEngine(app);

//test connection to DB
//connection();


//config body parser
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

//app.use(express.json());  // Để xử lý dữ liệu JSON
app.use(express.json());  // Để xử lý dữ liệu JSON
app.use(express.urlencoded({ extended: true }));  // Để xử lý form data


//init all web routes
initWebRoutes(app);
initApiRoutes(app);

const PORT = process.env.PORT || 8386;
app.listen(PORT, () => {
    console.log(">>> JWT Backend is running on the port = " + PORT);
})