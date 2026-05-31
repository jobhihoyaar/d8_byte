import {initializeApp} from "firebase/app";
import {doc, getFirestore, setDoc} from 'firebase/firestore';

const firebaseConfig = {
    apiKey: "AIzaSyDksvCli3Dp_oANTLc92lkXXvUqsKyWGQI",
    authDomain: "d8byte-f8b5c.firebaseapp.com",
    databaseURL: "https://d8byte-f8b5c-default-rtdb.firebaseio.com",
    projectId: "d8byte-f8b5c",
    storageBucket: "d8byte-f8b5c.firebasestorage.app",
    messagingSenderId: "264014952160",
    appId: "1:264014952160:web:a8ccc3ccfc322aab280285",
    measurementId: "G-6P9L1QN2PT"
};

// Initialize Firebase app + Firestore
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const questions = [
    {
        id: 1,
        text: "How do you prefer to spend your free time?",
        category: "E/I",
        options: [
            {
                text: "At social gatherings with friends",
                value: "E",
                description: "You feel energized by social interaction and group activities"
            },
            {
                text: "In quiet solitude with your thoughts",
                value: "I",
                description: "You recharge through alone time and self-reflection"
            }
        ]
    },
    {
        id: 2,
        text: "When solving problems, what's your approach?",
        category: "S/N",
        options: [
            {
                text: "Focus on concrete facts and details",
                value: "S",
                description: "You prefer working with known facts and proven methods"
            },
            {
                text: "Explore abstract concepts and possibilities",
                value: "N",
                description: "You enjoy theoretical discussions and innovative solutions"
            }
        ]
    },
    {
        id: 3,
        text: "How do you typically make decisions?",
        category: "T/F",
        options: [
            {
                text: "Through logical analysis and reasoning",
                value: "T",
                description: "You prioritize objective facts and rational thinking"
            },
            {
                text: "Based on feelings and personal values",
                value: "F",
                description: "You consider emotions and impact on people"
            }
        ]
    },
    {
        id: 4,
        text: "How do you prefer to organize your life?",
        category: "J/P",
        options: [
            {
                text: "With structure and planned schedules",
                value: "J",
                description: "You like having clear plans and organized routines"
            },
            {
                text: "With flexibility and spontaneity",
                value: "P",
                description: "You prefer keeping options open and adapting as you go"
            }
        ]
    },
    {
        id: 5,
        text: "In group discussions, how do you typically participate?",
        category: "E/I",
        options: [
            {
                text: "Actively engage and think out loud",
                value: "E",
                description: "You process thoughts externally and enjoy group brainstorming"
            },
            {
                text: "Listen first and speak after reflection",
                value: "I",
                description: "You prefer to process information internally before sharing"
            }
        ]
    },
    {
        id: 6,
        text: "When learning something new, what interests you more?",
        category: "S/N",
        options: [
            {
                text: "Understanding practical applications and real examples",
                value: "S",
                description: "You focus on how things work in the real world"
            },
            {
                text: "Exploring underlying patterns and future possibilities",
                value: "N",
                description: "You enjoy discovering connections and potential innovations"
            }
        ]
    }
]

const uploadQuestions = async () => {
    try {
        await setDoc(doc(db, 'settings', 'mbtiQuestions'), {
            questions: questions
        });
        console.log('Questions uploaded successfully!');
    } catch (error) {
        console.error('Error uploading questions:', error);
    }
};

uploadQuestions();
