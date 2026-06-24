const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');

dotenv.config({ path: './.env' });

const updates = [
    { id: '698df821104a5892ea2965ba', email: 'dharshanamoorthy27@gmail.com', password: '27-07-2010' },
    { id: '698df821104a5892ea2965bd', email: 'malavikasasikumar29@gmail.com', password: '29-08-2005' },
    { id: '698df821104a5892ea2965c0', email: 'teenarachealjohn11@gmail.com', password: '11-05-2010' },
    { id: '698df821104a5892ea2965c3', email: 'sindhuraguraman01@gmail.com', password: '01-11-2010' },
    { id: '698df821104a5892ea2965c6', email: 'getsiyalchristinaalwinjose1@gmail.com', password: '10-06-2010' },
    { id: '698df821104a5892ea2965c9', email: 'yaminimohan08@gmail.com', password: '08-12-2004' },
    { id: '698df821104a5892ea2965cc', email: 'sandhiyaravikumar25@gmail.com', password: '25-01-2011' },
    { id: '698df822104a5892ea2965cf', email: 'subikshasurya26@gmail.com', password: '26-11-2010' },
    { id: '698df822104a5892ea2965d2', email: 'steffaniaimmanuel29@gmail.com', password: '29-01-2007' },
    { id: '698df822104a5892ea2965d5', email: 'harshinisuresh28@gmail.com', password: '28-06-2005' },
    { id: '698df822104a5892ea2965d8', email: 'yogithavenkatasan23@gmail.com', password: '23-03-2010' },
    { id: '698df822104a5892ea2965db', email: 'joyanicajames30@gmail.com', password: '30-08-2009' },
    { id: '698df822104a5892ea2965de', email: 'charlinmaryjacobthulukkanam08@gmail.com', password: '08-04-2010' },
    { id: '698df822104a5892ea2965e1', email: 'thaslimasyed16@gmail.com', password: '16-04-2006' },
    { id: '698df822104a5892ea2965e4', email: 'bhavanakirankumar10@gmail.com', password: '10-09-2004' },
    { id: '698df822104a5892ea2965e7', email: 'nivethastainsthanagamani@gmail.com', password: '03-12-2010' },
    { id: '698df822104a5892ea2965ea', email: 'yasminmohammad19@gmail.com', password: '19-10-2010' },
    { id: '698df823104a5892ea2965ed', email: 'jenniferchristinajeswinpaul29@gmail.com', password: '29-06-2011' },
    { id: '698df823104a5892ea2965f0', email: 'vivekadinesh24@gmail.com', password: '24-09-2010' },
    { id: '698df823104a5892ea2965f3', email: 'kaviarasiv14@gmail.com', password: '14-10-2008' },
    { id: '698df823104a5892ea2965f6', email: 'sofiyamohammad29@gmail.com', password: '29-01-2006' },
    { id: '698df823104a5892ea2965f9', email: 'd76411927@gmail.com', password: '03-01-2011' },
    { id: '698df823104a5892ea2965fc', email: 'madhumithanivas29@gmail.com', password: '29-06-2008' },
    { id: '698df823104a5892ea2965ff', email: 'poojithasreerajadhurai31@gmail.com', password: '31-03-2011' },
    { id: '698df823104a5892ea296602', email: 'jasminemarks03@gmail.com', password: '03-08-2010' }
];

const fixAllUsers = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');

        let updatedCount = 0;

        for (const data of updates) {
            const user = await User.findById(data.id);
            if (user) {
                user.email = data.email.toLowerCase().trim();
                user.password = data.password.trim();
                // Since we are updating email, we need to be careful about unique constraint
                // But since we are mapping 1:1, it should be fine if we do it sequentially
                await user.save();
                updatedCount++;
                console.log(`Updated User ID: ${data.id} -> ${data.email}`);
            } else {
                console.log(`User ID NOT found: ${data.id}`);
            }
        }

        console.log(`\nSuccessfully fixed ${updatedCount} users to match spreadsheet.`);

        mongoose.connection.close();
    } catch (error) {
        console.error('Error during update:', error);
        process.exit(1);
    }
};

fixAllUsers();
