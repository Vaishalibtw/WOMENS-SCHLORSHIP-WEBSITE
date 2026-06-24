const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');

dotenv.config({ path: './.env' });

const usersToUpdate = [
    { email: 'dharshanamoorthy27@gmail.com', password: '27-07-2010' },
    { email: 'malavikasasikumar29@gmail.com', password: '29-08-2005' },
    { email: 'teenarachealjohn11@gmail.com', password: '11-05-2010' },
    { email: 'sindhuraguraman01@gmail.com', password: '01-11-2010' },
    { email: 'getsiyalchristinaalwinjose1@gmail.com', password: '10-06-2010' },
    { email: 'yaminimohan08@gmail.com', password: '08-12-2004' },
    { email: 'sandhiyaravikumar25@gmail.com', password: '25-01-2011' },
    { email: 'subikshasurya26@gmail.com', password: '26-11-2010' },
    { email: 'steffaniaimmanuel29@gmail.com', password: '29-01-2007' },
    { email: 'harshinisuresh28@gmail.com', password: '28-06-2005' },
    { email: 'yogithavenkatasan23@gmail.com', password: '23-03-2010' },
    { email: 'joyanicajames30@gmail.com', password: '30-08-2009' },
    { email: 'charlinmaryjacobthulukkanam08@gmail.com', password: '08-04-2010' },
    { email: 'thaslimasyed16@gmail.com', password: '16-04-2006' },
    { email: 'bhavanakirankumar10@gmail.com', password: '10-09-2004' },
    { email: 'nivethastainsthanagamani@gmail.com', password: '03-12-2010' },
    { email: 'yasminmohammad19@gmail.com', password: '19-10-2010' },
    { email: 'jenniferchristinajeswinpaul29@gmail.com', password: '29-06-2011' },
    { email: 'vivekadinesh24@gmail.com', password: '24-09-2010' },
    { email: 'kaviarasiv14@gmail.com', password: '14-10-2008' },
    { email: 'sofiyamohammad29@gmail.com', password: '29-01-2006' },
    { email: 'd76411927@gmail.com', password: '03-01-2011' },
    { email: 'madhumithanivas29@gmail.com', password: '29-06-2008' },
    { email: 'poojithasreerajadhurai31@gmail.com', password: '31-03-2011' },
    { email: 'jasminemarks03@gmail.com', password: '03-08-2010' }
];

const bulkUpdatePasswords = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');

        let updatedCount = 0;
        let notFoundCount = 0;

        for (const data of usersToUpdate) {
            const user = await User.findOne({ email: data.email.toLowerCase() });
            if (user) {
                user.password = data.password;
                await user.save();
                updatedCount++;
                console.log(`Updated: ${data.email}`);
            } else {
                notFoundCount++;
                console.log(`Not found: ${data.email}`);
            }
        }

        console.log(`\nUpdate complete:`);
        console.log(`Successfully updated: ${updatedCount}`);
        console.log(`Users not found: ${notFoundCount}`);

        mongoose.connection.close();
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
};

bulkUpdatePasswords();
