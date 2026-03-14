use fraudshield_banking

db.createCollection("transactions")



db.transactions.updateMany(
  {},
  [
    {
      $set : {
        Is_International_Transaction : { $eq: ["$Is_International_Transaction", "Yes"] }, 
        Is_New_Merchant : { $eq: ["$Is_New_Merchant", "Yes"] }, 
        Unusual_Time_Transaction : { $eq: ["$Unusual_Time_Transaction", "Yes"] } 
      }
    }
  ]
)

db.transactions.find({Fraud_Label : 'Normal'}).count()
db.transactions.find().count()
((db.transactions.find({Fraud_Label : 'Normal'}).count() / db.transactions.find().count()) * 100);

Environ : 95,15 %
100 - 95,15 = 4,85 % de transactions frauduleuses

db.transactions.find().sort({"Transaction_Amount (in Million)" : -1}).limit(1)

2.1.3
db.transactions.aggregate([
  {
    $match: {
      Customer_ID: { $exists: true }
    }
  },
  {
    $group: {
      _id: "$Customer_ID",
      numberOfTransactions: { $sum: 1 }
    }
  },
  {
    $sort: {
      numberOfTransactions: -1
    }
  },
  {
    $limit: 10
  },
])

2.2.1
db.transactions.find({
  'Transaction_Amount (in Million)': { $gt: 5 },
  Is_International_Transaction: true,
  Card_Type: 'Credit',
  Previous_Fraud_Count: { $gt: 0 }
}).count();

db.transactions.find({
  'Transaction_Amount (in Million)': { $gt: 5 },
  Is_International_Transaction: true,
  Card_Type: 'Credit',
  Previous_Fraud_Count: { $gt: 0 }
  Fraud_Label: { $ne: 'Normal' }
}).count();

2.2.2

db.transactions.find({
  Unusual_Time_Transaction: true,
  Distance_From_Home: { $gt: 0 },
}).count();

db.transactions.find({
  Unusual_Time_Transaction: true,
  Distance_From_Home: { $gt: 0 },
  Fraud_Label: { $ne: 'Normal' }
}).count();

2.2.3
db.transactions.find(
  {
    Merchant_Category: { $in: ['Electronics', 'Jewelry', 'Luxury Goods'] }
  },
  {
    _id: 0,
    Transaction_ID: 1,
    'Transaction_Amount (in Million)': 1,
    Merchant_Category: 1,
    Fraud_Label: 1
  }
)

2.3.1
db.transactions.find({
    Customer_ID: 12345,
    Transaction_Date: {$gte : ISODate('2025-01-15T00:00:00.000Z'), $lte : ISODate('2025-02-15T00:00:00.000Z')}
})

db.transactions.updateMany(
  {
    Customer_ID: 12345,
    Transaction_Date: {
      $gte: ISODate('2025-01-15T00:00:00.000Z'),
      $lt: ISODate('2025-02-16T00:00:00.000Z')
    }
  },
  {
    $set: {
      Fraud_Label: 'Normal'
    }
  }
)

2.3.2

db.transactions.updateMany(
  {},
  {
    $set: { risk_level: 'LOW' }
  }
)
db.transactions.updateMany(
  {
    $or: [
      { 'Transaction_Amount (in Million)': { $gt: 5 } },
      { Is_International_Transaction: true },
      { Failed_Transaction_Count: { $gt: 3 } }
    ]
  },
  {
    $set: { risk_level: 'MEDIUM' }
  }
)
db.transactions.updateMany(
  {
    $or: [
      { 'Transaction_Amount (in Million)': { $gt: 10 } },
      { Previous_Fraud_Count: { $gt: 2 } },
      { Distance_From_Home: { $gt: 500 } }
    ]
  },
  {
    $set: { risk_level: 'HIGH' }
  }
)
2.3.3
db.transactions.updateMany(
  {
    Transaction_Date: { $lt: ISODate('2024-03-10T00:00:00.000Z') }
  },
  {
    $set: { IP_Address: 'ANONYMIZED' }
  }
)

Pas de transactions avec une date antérieure au 10 mars 2024, donc aucune mise à jour n'a été effectuée.

2.4.1

db.transactions.aggregate([
  {
    $match: {
      Fraud_Label: { $ne: "Normal" },
      Failed_Transaction_Count: { $gte: 2 }
    }
  },
  {
    $out: "archive_transactions"
  }
])



db.archive_transactions.find({
  $or: [
    { Fraud_Label: "Normal" },
    { Failed_Transaction_Count: { $lt: 2 } }
  ]
}).count()

db.transactions.deleteMany({
  Fraud_Label: { $ne: "Normal" },
  Failed_Transaction_Count: { $gte: 2 }
})

db.transactions.find().count()


3.1.1

db.transactions.aggregate([
  {
    $match: {
      Fraud_Label: "Fraud"
    }
  },
  {
    $group: {
      _id: {
          $substr: ["$Transaction_Time", 0, 2]
      },
      fraudCount: { $sum: 1 }
    }
  },
  {
    $sort: {
      fraudCount: -1
    }
  },
  {
    $project: {
      _id: 0,
      hour: "$_id",
      fraudCount: 1
    }
  },
])
3.1.2

db.transactions.aggregate([
  {
    $group: {
      _id: {
        Customer_ID: "$Customer_ID",
       
            date: "$Transaction_Date"

      },
      transactionsPerDay: { $sum: 1 },
      hasFraud: {
        $max: {
          $cond: [{ $eq: ["$Fraud_Label", "Fraud"] }, 1, 0]
        }
      }
    }
  },
  {
    $match: {
      transactionsPerDay: { $gt: 10 },
      hasFraud: 1
    }
  },
  {
    $group: {
      _id: "$_id.Customer_ID",
      totalTransactions: { $sum: "$transactionsPerDay" }
    }
  },
  {
    $project: {
      _id: 0,
      Customer_ID: "$_id",
      totalTransactions: 1
    }
  },
  {
    $sort: {
      totalTransactions: -1
    }
  }
])

3.2.1

db.transactions.aggregate([
  {
    $group: {
      _id: "$Transaction_Location",
      totalTransactions: { $sum: 1 },
      fraudCount: {
        $sum: {
          $cond: [{ $eq: ["$Fraud_Label", "Fraud"] }, 1, 0]
        }
      },
      
      }
  },
  {
    $sort: {
      fraudCount: -1,
      totalTransactions: -1
    }
  },
 {
    $project: {
      _id: 0,
      location: "$_id",
      totalTransactions: 1,
      fraudCount: 1,
      fraudRateInPercent: {
              $round: [
                {
                  $multiply: [
                    { $divide: ["$fraudCount", "$totalTransactions"] },
                    100
                  ]
                },
                2
              ]
      }
    }
  },
    {
    $limit: 5
  }, 
])
3.2.2
db.transactions.aggregate([
  {
    $match : {
       $expr: {
    $ne: ["$Customer_Home_Location", "$Transaction_Location"]
  },
      Distance_From_Home : { $gte : 200}
    }
  },
    {
    $group: {
			_id : "$id",
      totalTransactions: { $sum: 1 },
      fraudCount: {
        $sum: {
          $cond: [{ $eq: ["$Fraud_Label", "Fraud"] }, 1, 0]
        }
      },
      
      }
  },
  {
    $project: {    
      fraudRate: {
        $concat: [
          {
            $toString: {
              $round: [
                {
                  $multiply: [
                    { $divide: ["$fraudCount", "$totalTransactions"] },
                    100
                  ]
                },
                1
              ]
            }
          },
          "%"
        ]
      }
    }
  }
])
3.3.1

db.transactions.aggregate([
  {
    $match: {
      Fraud_Label: "Fraud"
    }
  },
  {
    $group: {
      _id: "$Merchant_ID",
      montantTotal: {
        $sum: "$Transaction_Amount (in Million)"
      },
      fraudCount: { $sum: 1 }, 
      avgMontant: {
        $avg: "$Transaction_Amount (in Million)"
      }
    }
  },
  {
    $sort: {
      montantTotal: -1,
      fraudCount: -1
    }
  },
  {
    $limit: 10
  },
  {
    $project: {
      _id: 0,
      MerchantID: "$_id",
      montantTotal: 1,
      fraudCount: 1,
      avgMontant: 1  
    }
  }
])
3.3.2
db.transactions.aggregate([ // calcul le ratio d'utilisation de carte de crédit et débit en fonction des catégories de marchants
  {
    $match: {
      Card_Type: { $in: ["Credit", "Debit"] } // on veut que des transactions avec des type de cartes défini
    }
  },
  {
    $group: { // on groupe par catégorie de marchant et type de carte pour compter le nombre de transactions dans chaque groupe
      _id: {
        category: "$Merchant_Category",
        cardType: "$Card_Type"
      },
      transactionCount: { $sum: 1 }
    }
  },
  { // on regroupe par catégorie de marchant pour calculer les ratios
    $group: {
      _id: "$_id.category",
      creditCount: {
        $sum: {
          $cond: [{ $eq: ["$_id.cardType", "Credit"] }, "$transactionCount", 0]
        }
      },
      debitCount: {
        $sum: {
          $cond: [{ $eq: ["$_id.cardType", "Debit"] }, "$transactionCount", 0]
        }
      }
    }
  },{
    $sort: { Credit_Debit_Ratio: -1 }
  },
  {
    $project: {
      Merchant_Category: "$_id",
      Credit_Count: 1,
      Debit_Count: 1,
      Credit_Debit_Ratio: {
        $divide: ["$creditCount", "$debitCount"]        
      },
      _id: 0
    }
  },
  
]);

3.4.1
db.transactions.aggregate([
  {
    $match: {
      $expr: {
        $gt: [
          "$Transaction_Amount (in Million)",
          { $multiply: ["$Avg_Transaction_Amount (in Million)", 3] }
        ]
      }
    }
  },
  {
    $group: {
      _id: null,
      totalTransactions: { $sum: 1 },
      fraudCount: {
        $sum: {
          $cond: [{ $eq: ["$Fraud_Label", "Fraud"] }, 1, 0]
        }
      }
    }
  },
  {
    $project: {
      _id: 0,
      totalTransactions: 1,
      fraudCount: 1,
      fraudRate: {
        $round: [
          {
            $multiply: [
              { $divide: ["$fraudCount", "$totalTransactions"] },
              100
            ]
          },
          2
        ]
      }
    }
  }
])
3.4.2
db.transactions.aggregate([
  {
    $match: {
      Is_New_Merchant: true,
      Is_International_Transaction: true
    }
  },
  {
    $group: {
      _id: null,
      totalTransactions: { $sum: 1 },
      fraudCount: {
        $sum: {
          $cond: [{ $eq: ["$Fraud_Label", "Fraud"] }, 1, 0]
        }
      }
    }
  },
  {
    $project: {
      _id: 0,
      totalTransactions: 1,
      fraudCount: 1,
      fraudRate: {
        $round: [
          {
            $multiply: [
              { $divide: ["$fraudCount", "$totalTransactions"] },
              100
            ]
          },
          2
        ]
      }
    }
  }
])
3.4.3
db.transactions.aggregate([
  {
    $match: {
      $expr: {
        $gte: [
          {
            $add: [
              { $cond: { if: { $gt: ['$Transaction_Amount (in Million)', { $multiply: ['$Avg_Transaction_Amount (in Million)', 2] }] }, then: 1, else: 0 } },
              { $cond: { if: { $eq: ["$Unusual_Time_Transaction", true] }, then: 1, else: 0 } },
              { $cond: { if: { $eq: ["$Is_New_Merchant", true] }, then: 1, else: 0 } },
              { $cond: { if: { $eq: ["$Is_International_Transaction", true] }, then: 1, else: 0 } },
              { $cond: { if: { $gt: ["$Distance_From_Home", 100] }, then: 1, else: 0 } },
              { $cond: { if: { $gt: ["$Daily_Transaction_Count", 10] }, then: 1, else: 0 } }
            ]
          },
          3
        ]
      }
    }
  },
  {
    $group: {
      _id: null,
      totalTransactions: { $sum: 1 },
      fraudCount: {
        $sum: {
          $cond: [{ $eq: ["$Fraud_Label", "Fraud"] }, 1, 0]
        }
      }
    }
  },
  {
    $project: {
      _id: 0,
      totalTransactions: 1,
      fraudCount: 1,
      fraudRate: {
        $round: [
          {
            $multiply: [
              { $divide: ["$fraudCount", "$totalTransactions"] },
              100
            ]
          },
          2
        ]
      }
    }
  }
])

4.1.2

db.transactions.find({ 
Fraud_Label: "Fraud", 
Unusual_Time_Transaction: true 
}).explain("executionStats")

db.transactions.find({ 
Fraud_Label: "Fraud", 
risk_level: "HIGH" 
}).explain("executionStats")

db.transactions.find({ 
Fraud_Label: "Fraud", 
"Transaction_Amount (in Million)": {
  $gt : 5
} 
}).explain("executionStats")



4.2.2
db.transactions.createIndex(
  {
    Customer_ID: 1,
    Transaction_Date : -1,
    "TransactionAmount (in Million)" : 1
  }
)

4.2.3
db.transactions.createIndex(
  {
    Transaction_Location: 1,
    Merchant_Category : 1
  }
)

4.2.4
db.transactions.createIndex(
  { IP_Address: 1 },
  { unique: true }
)

 Index build failed: 9f742595-42a5-4edf-b80e-39a30fadc34c: Collection fraudshield_banking.transactions ( 9475f58b-2cd4-4208-9f8d-b4fd08a362b8 ) :: caused by :: E11000 duplicate key error collection: fraudshield_banking.transactions index: IP_Address_1 dup key: { IP_Address: null }
 mais noramlement E11000 

4.3.1

db.transactions.createIndex(
  {
    Customer_ID: 1,
    Transaction_Date: -1,
    "Transaction_Amount (in Million)": -1
  },
  {
    partialFilterExpression: {
      $and: [
        { Fraud_Label: "Fraud" },
        { "Transaction_Amount (in Million)": { $gt: 1 } }
      ]
    },
    name: "idx_high_value_fraud"
  }
)

4.3.2
db.transactions.createIndex(
  {Previous_Fraud_Count : -1},
  {
    sparse : true
  }
)
4.3.3
db.users.stats().indexSizes
db.transactions.aggregate([
  { $indexStats: {} }
])


4.4.1
db.transactions.find( 
  { Customer_ID: 84394 }, 
  { Customer_ID: 1, "Transaction_Amount (in Million)": 1, Transaction_Date: 1, _id: 0 } ).explain("executionStats")

  5.1.1
  db.transactions.aggregate([
  {
    $group: {
      _id: "$Card_Type",
      montantTotal: { 
        $sum: "$Transaction_Amount (in Million)" 
      },
      montantMoyen: { 
        $avg: "$Transaction_Amount (in Million)" 
      },
      nombreTransactions: { 
        $sum: 1 
      }
    }
  },
  {
    $sort: { 
      montantTotal: -1 
    }
  },{
    $project : {
      _id : 0,
      CardType : "$_id",
      MontantTotalenMillion : "$montantTotal",
      MontantMoyenenMillion : "$montantMoyen",
      NombreDeTransaction : "$nombreTransactions"
    }
  }
])

5.1.2 
Changement dues au manque de données correcte
db.transactions.aggregate([
  {
    $group: {
      _id: "$Merchant_Category",
      nombreTransactions: { 
        $sum: 1 
      },
      fraudCount: {
        $sum: {
          $cond: [{ $eq: ["$Fraud_Label", "Fraud"] }, 1, 0]
        }
      },
      montantTotalFraudes: {
        $sum: {
          $cond: [
            { $eq: ["$Fraud_Label", "Fraud"] },
            "$Transaction_Amount (in Million)",
            0
          ]
        }
      }
    }
  },
  {
    $project: {
      _id: 0,
      CatégorieMarchand: "$_id",
      NombreDeTransaction: "$nombreTransactions",
      NombreDeFraude: "$fraudCount",
      TauxDeFraudeEnPourcentage: {
        $round: [
          {
            $multiply: [
              {
                $divide: ["$fraudCount", "$nombreTransactions"]
              },
              100
            ]
          },
          1
        ]
      },
      MontantMoyenFraude: {
        $round: [
          {
            $cond: [
              { $eq: ["$fraudCount", 0] },
              0,
              { $divide: ["$montantTotalFraudes", "$fraudCount"] }
            ]
          },
          2
        ]
      }
    }
  },
  {
    $match: {
      TauxDeFraudeEnPourcentage: { $gt: 3 }
    }
  },
  {
    $sort: {
      TauxDeFraudeEnPourcentage: -1
    }
  }
])

5.1.3
db.transactions.aggregate([
  { 
    $group: {
      _id: "$Customer_ID", 
      SoldeEnMillion: { 
        $max: "$Account_Balance (in Million)" 
      }, 
      NombreTransactions: {
        $sum: 1 
      } 
    } 
  },

  { 
    $sort: { 
      SoldeEnMillion: -1 
    } 
  },
  { 
    $limit: 20 
  },
    { 
    $project: 
    { _id: 0, 
      Customer_ID: "$_id", 
      SoldeEnMillion: 1, 
      NombreTransactions: 1 
    }
  },
])

5.2.1


db.transactions.aggregate([  
  {
    $group: {
      _id: {
        Année: { $isoWeekYear: "$Transaction_Date" },
        Semaine: { $isoWeek: "$Transaction_Date" }
      },
      Nombre_Transactions: { $sum: 1 },
      Nombre_Fraudes: {
        $sum: {
          $cond: [{ $eq: ["$Fraud_Label", "Fraud"] }, 1, 0]
        }
      },
      Montant_Total_Fraudes_in_Milion: {
        $sum: {
          $cond: [
            { $eq: ["$Fraud_Label", "Fraud"] },
            "$Transaction_Amount (in Million)",
            0
          ]
        }
      },
      Montant_Moyen_Fraude: {
        $avg: {
          $cond: [
            { $eq: ["$Fraud_Label", "Fraud"] },
            "$Transaction_Amount (in Million)",
            0
          ]
        }
      }
    }
  },
  {
    $project: {
      _id: 0,
      Année: "$_id.Année",
      Semaine: "$_id.Semaine",
      Nombre_Transactions: 1,
      Nombre_Fraudes: 1,
      Montant_Total_Fraudes_in_Milion: 1,
      Montant_Moyen_Fraude: { $round: ["$Montant_Moyen_Fraude", 2] },
    }
  },
])
5.2.2
Pour avoir des données liées à la question il faut refaire un import de zero du dump csv

db.transactions.aggregate([
  {
    $facet: {
      groupe1: [
        { $match: { Previous_Fraud_Count: 0 } },
        {
          $group: {
            _id: null,
            totalTransactions: { $sum: 1 },
            fraudesActuelles: {
              $sum: { $cond: [{ $eq: ["$Fraud_Label", "Fraud"] }, 1, 0] }
            },
            montantMoyen: { $avg: "$Transaction_Amount (in Million)" }
          }
        },
        {
          $project: {
            _id: 0,
            Groupe: "Groupe 1 : Clients propres (0 fraude)",
            TauxFraudeActuel_enPourcentage: {
              $round: [
                { $multiply: [{ $divide: ["$fraudesActuelles", "$totalTransactions"] }, 100] },
                2
              ]
            },
            MontantMoyenTransactionsEnMillion: { $round: ["$montantMoyen", 2] }
          }
        }
      ],
      
      groupe2: [
        { $match: { Previous_Fraud_Count: { $gte: 1, $lte: 2 } } },
        {
          $group: {
            _id: null,
            totalTransactions: { $sum: 1 },
            fraudesActuelles: {
              $sum: { $cond: [{ $eq: ["$Fraud_Label", "Fraud"] }, 1, 0] }
            },
            montantMoyen: { $avg: "$Transaction_Amount (in Million)" }
          }
        },
        {
          $project: {
            _id: 0,
            Groupe: "Groupe 2 : Risque modéré (1-2 fraudes)",
            TauxFraudeActuel_enPourcentage: {
              $round: [
                { $multiply: [{ $divide: ["$fraudesActuelles", "$totalTransactions"] }, 100] },
                2
              ]
            },
            MontantMoyenTransactionsEnMillion: { $round: ["$montantMoyen", 2] }
          }
        }
      ],
      
      groupe3: [
        { $match: { Previous_Fraud_Count: { $gt: 2 } } },
        {
          $group: {
            _id: null,
            totalTransactions: { $sum: 1 },
            fraudesActuelles: {
              $sum: { $cond: [{ $eq: ["$Fraud_Label", "Fraud"] }, 1, 0] }
            },
            montantMoyen: { $avg: "$Transaction_Amount (in Million)" }  
          }
        },
        {
          $project: {
            _id: 0,
            Groupe: "Groupe 3 : Haut risque (>2 fraudes)",
            TauxFraudeActuel_enPourcentage: {
              $round: [
                { $multiply: [{ $divide: ["$fraudesActuelles", "$totalTransactions"] }, 100] },
                2
              ]
            },
            MontantMoyenTransactionsEnMillion: { $round: ["$montantMoyen", 2] }
          }
        }
      ]
    }
  },
])

5.2.3

db.transactions.aggregate([
  {
    $group: {
      _id: { $substr: ["$Transaction_Time", 0, 2] },
      total: { $sum: 1 },
      fraudes: {
        $sum: { $cond: [{ $eq: ["$Fraud_Label", "Fraud"] }, 1, 0] }
      }
    }
  },
  {
    $project: {
      _id: 0,
      heure: "$_id",
      ratioFraudePourcentage: {
        $round: [
          { $multiply: [{ $divide: ["$fraudes", "$total"] }, 100] },
          2
        ]
      }
    }
  },
  {
    $sort: { ratioFraudePourcentage: -1 }
  },
  {
    $limit: 5
  }
])

5.3.1

db.merchants.insertMany([
  {
    Merchant_ID: 97028,
    nom: "ATM Singapore Central",
    adresse: "123 Orchard Road, Singapore 238858",
    categorie: "ATM",
    date_ouverture: new Date("2019-06-15T00:00:00Z"),
  },
  {
    Merchant_ID: 42828,
    nom: "Restaurant XYZ",
    adresse: "456 Bukit Timah Road, Singapore 228845",
    categorie: "Restaurant",
    date_ouverture: new Date("2020-03-20T00:00:00Z"),
  },
  {
    Merchant_ID: 27901,
    nom: "Electronics Store",
    adresse: "789 Clementi Road, Singapore 228899",
    categorie: "Electronics",
    date_ouverture: new Date("2021-10-15T00:00:00Z"),
  },
  {
    Merchant_ID: 51759,
    nom: "Fuel Station",
    adresse: "101 Jurong East Road, Singapore 600101",
    categorie: "Fuel",
    date_ouverture: new Date("2022-07-25T00:00:00Z"),
  },
  {
    Merchant_ID: 74937,
    nom: "Grocery Mart",
    adresse: "321 Little India Road, Singapore 228811",
    categorie: "Grocery",
    date_ouverture: new Date("2023-02-12T00:00:00Z"),
  },
  {
    Merchant_ID: 62567,
    nom: "Fashion Store",
    adresse: "456 Orchard Road, Singapore 238858",
    categorie: "ATM",
    date_ouverture: new Date("2008-09-10T00:00:00Z"),
  },
  {
    Merchant_ID: 41227,
    nom: "Luxury Boutique",
    adresse: "789 Marina Bay Sands, Islamabad 018956",
    categorie: "ATM",
    date_ouverture: new Date("2018-11-05T00:00:00Z"),
  },
  {
    Merchant_ID: 76066,
    nom: "Tech Store",
    adresse: "221B Baker Street, London 238858",
    categorie: "Electronics",
    date_ouverture: new Date("2020-05-15T00:00:00Z"),
  },
  {
    Merchant_ID: 67657,
    nom: "Coffee Shop",
    adresse: "123 Main Street, New York 10001",
    categorie: "Restaurant",
    date_ouverture: new Date("2019-08-20T00:00:00Z"),
  },
  {
    Merchant_ID: 17739,
    nom: "Bookstore",
    adresse: "456 Elm Street, San Francisco 94101",
    categorie: "ATM",
    date_ouverture: new Date("2018-03-15T00:00:00Z"),
  }
]);

db.transactions.aggregate([
  {
    $match: { Fraud_Label: "Fraud" }
  },
  {
    $lookup: {
      from: "merchants",
      localField: "Merchant_ID",
      foreignField: "Merchant_ID",
      as: "merchant_info"
    }
  },
  {
    $project: {
      _id: 0,
      Transaction_ID: 1,
      "Transaction_Amount (in Million)": 1,
      Merchant_Name: {
        $arrayElemAt: ["$merchant_info.nom", 0]
      },
      Merchant_Category: {
        $arrayElemAt: ["$merchant_info.categorie", 0]
      }
    }
  },
  {
    $sort: { "Transaction_Amount (in Million)": -1 }
  },
])

5.3.2 

skip


5.4.1 



db.transactions.aggregate([
  {
    $group: {
      _id: {
        Transaction_ID: "$Transaction_ID",
        Transaction_Amount: "$Transaction_Amount (in Million)",
        Fraud_Label: "$Fraud_Label",
        Is_International: "$Is_International_Transaction",
        Is_New_Merchant: "$Is_New_Merchant",
        Unusual_Time: "$Unusual_Time_Transaction",
        Distance: "$Distance_From_Home",
        Avg_Amount: "$Avg_Transaction_Amount (in Million)",
        Failed_Count: "$Failed_Transaction_Count"
      }
    }
  },
  {
    $project: {
      _id: 0,
      Transaction_ID: "$_id.Transaction_ID",
      Fraud_Label: "$_id.Fraud_Label",
      score_suspicion: {
        $add: [
          { $cond: ["$_id.Is_International", 3, 0] },
          { $cond: ["$_id.Is_New_Merchant", 2, 0] },
          { $cond: ["$_id.Unusual_Time", 2, 0] },
          { $cond: [{ $gt: ["$_id.Distance", 100] }, 2, 0] },
          {
            $cond: [
              { $gt: ["$_id.Transaction_Amount", { $multiply: ["$_id.Avg_Amount", 2] }] },
              3,
              0
            ]
          },
          "$_id.Failed_Count"
        ]
      }
    }
  },
  {
    $sort : {
      score_suspicion : -1
    }
  },
  {
    $limit : 50
  }
])

5.4.2 skip

6.1.1 

qkip

6.1.2
skip


6.2.1
db.transactions.createIndex({
  Customer_ID: 1,
  Fraud_Label: 1,
  Transaction_Amount: -1, 
  Transaction_Date: 1     
});

Voir screenshots pour avant / après


6.2.2 

db.transactions.createIndex(
  { Customer_ID: 1, Fraud_Label: 1 },
  { sparse: true,}
)
Le client 84394 n'a pas de fraudes mais c'est le même principe

db.transactions.find(
  { Customer_ID: 84394, Fraud_Label: "Normal" },
)
.limit(1)

6.3.1

db.createView(
  "public_transactions",
  "transactions",
  [
    {
      $match: {
        Transaction_Date: {
          $gte: new Date(new Date().getFullYear(), new Date().getMonth() - 1, 1),
          $lt: new Date(new Date().getFullYear(), new Date().getMonth(), 1)
        }
      }
    },
    {
      $project: {
        IP_Address: 0,
        Device_ID: 0,
        Customer_Home_Location: 0
      }
    }
  ]
);
6.3.2 
db.createView(
  "fraud_summary_by_merchant_category",
  "transactions",
  [
    {
      $match: {
        Fraud_Label: "Fraud"
      }
    },
    {
      $group: {
        _id: "$Merchant_Category",
        total_fraud_transactions: { $sum: 1 },
        total_fraud_amount: { $sum: "$Transaction_Amount (in Million)" },
        avg_fraud_amount: { $avg: "$Transaction_Amount (in Million)" },
      }
    },
    {
      $project: {
        _id: 0,
        merchant_category: "$_id",
        total_fraud_transactions: 1,
        total_fraud_amount: { $round: ["$total_fraud_amount", 2] },
        avg_fraud_amount: { $round: ["$avg_fraud_amount", 2] },
      }
    },
    {
      $sort: {
        total_fraud_amount: -1
      }
    }
  ]
);

7.2
db.transactions.countDocuments({
  Fraud_Label: "Fraud",
  Transaction_Date: {
    $gte: new Date(new Date().getTime() - 24 * 60 * 60 * 1000)
  }
});

db.transactions.aggregate([
  {
    $match: {
      Fraud_Label: "Fraud",
      Transaction_Date: {
        $gte: new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate() - 7)
      }
    }
  },
  {
    $group: {
      _id: "$Merchant_Category",
      total_fraud_transactions: { $sum: 1 },
      total_fraud_amount: { $sum: "$Transaction_Amount (in Million)" }
    }
  },
  {
    $sort: { total_fraud_amount: -1 }
  },

  {
    $project: {
      _id: 0,
      Merchant_Category: "$_id",
      Total_Fraud_Transactions: 1,
      Total_Fraud_AmountInMillion: { $round: ["$total_fraud_amount", 2] }
    }
  },
    {
    $limit: 5
  },
]);

skip 

db.transactions.aggregate([
  {
    $match: {
      Fraud_Label: "Fraud",
      Transaction_Date: {
        $gte: new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate() - 1)
      }
    }
  },
  {
    $group: {
      _id:  "$Transaction_Date" ,
      total_fraud_amount: { $sum: "$Transaction_Amount (in Million)" }
    }
  },
  {
    $project: {
      _id: 0,
      Date: "$_id",
      Total_Fraud_Amount: { $round: ["$total_fraud_amount", 2] }
    }
  }
]);

skip







